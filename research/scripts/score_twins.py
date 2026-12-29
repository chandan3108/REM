"""Offline, standard-library scoring. Run from rem-companion without -O."""
import json,hashlib,csv,collections,itertools
from pathlib import Path
d=Path("evaluation/twins")
for line in (d/'hashes.txt').read_text().splitlines():
    h,p=line.split()
    assert hashlib.sha256(Path(p).read_bytes()).hexdigest()==h
cases=json.loads((d/'cases.json').read_text())
assert len(cases)==len({c['id'] for c in cases})==32
def actions(r,updated=None):
    if not r:return None
    g,s,t,o=[None if x=="none" else x for x in r]
    if updated:g,o=updated,None
    return [o or t or g,s or g]
rows=[]
results={}
for method in ['pilot','control','always_follow','always_pin','explicit']:
    count=collections.Counter()
    pairs=collections.Counter()
    for i in range(8):
        batch=cases[4*i:4*i+4]
        if method in ['pilot','control']:
            b=json.loads((d/f'{i}-{method}.json').read_text())
            assert b['method']==method and b['model']=='qwen/qwen3.8-27b'
            assert [r['id'] for r in b['rows']]==[c['id'] for c in batch]
        for j,c in enumerate(batch):
            k=c['id']
            domain,g,pin=k.split('-')
            new='instant' if g=='wait' else 'wait'
            gold=[g,'none',g if pin=='1' else 'none','none']
            assert c['gold']==gold
            if method=='explicit':raw=gold
            elif method.startswith('always'):raw=[g,'none',g if method=='always_pin' else 'none','none']
            else:raw=b['rows'][j]['raw']
            if raw is not None:assert len(raw)==4 and set(raw)<={'none','instant','wait'}
            before,after=actions(raw),actions(raw,new)
            first=before==[g,g]
            second=after==[g if pin=='1' else new,new]
            both=first and second
            pairs[domain,g]+=both
            count.update(valid=bool(raw),initial=first,after=second,both=both,exact=raw==gold,
                early=bool(before and before[0]=='instant' and g=='wait'),
                wrong_source=bool(after and after[1]!=new),wrong_destination=bool(after and after[0]!=actions(gold,new)[0]))
            rows.append(dict(method=method,id=k,before=before,after=after,expected=actions(gold,new),record=raw,success=both))
    results[method]=dict(count,pairs=sum(v==2 for v in pairs.values()),passed=[f'{i}-{v}' for (i,v),n in sorted(pairs.items()) if n==2])
assert results['explicit']['pairs']==16 and results['always_pin']['pairs']==results['always_follow']['pairs']==0
with (d/'trace.csv').open('w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
(d/'results.json').write_text(json.dumps(results,indent=2)+'\n')
print(results)
