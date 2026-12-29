"""Offline reproducibility check, preserving the original files."""
from pathlib import Path
import json,shutil,subprocess,sys,tempfile
if not __debug__: raise SystemExit('Run without -O.')
root=Path(__file__).resolve().parent
page=(root.parent/'app/cafe.js').read_text()
def embedded(key):
    return json.JSONDecoder().raw_decode(page.split(key,1)[1])[0]
assert len(embedded('const assets='))==27
with tempfile.TemporaryDirectory() as td:
    out=Path(td)
    for folder in ('scripts','evaluation','backend'):
        shutil.copytree(root/folder,out/folder)
    for file in ['audit','score_twins','probe_rem','order']:
        subprocess.run([sys.executable,'scripts/'+file+'.py'],cwd=out,check=True,stdout=subprocess.DEVNULL)
        print(file,'passed')
    def result(name):
        rel='evaluation/'+name+'.json'
        fresh=json.loads((out/rel).read_text())
        assert fresh==json.loads((root/rel).read_text()),name
        return fresh
    pilot=result('audit')
    assert pilot['pilot']['scoped']['exact']==4
    scores=result('twins/results')
    assert scores==embedded(',scores=')
    assert [scores[m]['pairs'] for m in ['pilot','control']]==[0,5]
    assert (out/'evaluation/twins/trace.csv').read_bytes()==(root/'evaluation/twins/trace.csv').read_bytes()
    result('twins/diagnostics')
    result('probes/word_swap')
    assert result('probes/audit')['control']['S']['pairs']==10
    expected=json.loads((root/'evaluation/probes/order.json').read_text())
    assert expected==embedded(',models=')
    actual=json.loads((out/'evaluation/probes/order.json').read_text())
    for k,v in expected.items():
        for field in v:
            if field=='weights':assert max(abs(a-b) for a,b in zip(v[field],actual[k][field]))<1e-8
            else:assert abs(v[field]-actual[k][field])<1e-8
    cases={c['id']:c for c in result('twins/cases')}
    for m in ('pilot','control'):
        for n in range(8):
            for r in result(f'twins/{n}-{m}')['rows']:cases[r['id']][m]=r['raw']
    assert cases==embedded('const rows=')
    for name,v in result('probes/minilm')['splits'].items():
        good=[k for k,x in v['predictions'].items() if k[-1]==x]
        assert len(good)==v['correct'] and sum(k.endswith('0') and k[:-1]+'1' in good for k in good)==v['both']
    print('Verified the archived dialogue scores, retrieval training, controls and demo data.')
