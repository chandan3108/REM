"""Post hoc retrieval sensitivity check. Reuse the full finite layout space."""
import json
from pathlib import Path
from order import train, test

def repeat():
    results={}
    for seed in range(10):
        results[str(seed)]={}
        for mode in ('position','shuffled','timestamp'):
            results[str(seed)][mode]=test(train(mode,seed))
    return results

if __name__=='__main__':
    rows=repeat()
    for mode in ('position','shuffled','timestamp'):
        for key in ('chronological','correct','ties'):
            counts=[r[mode][key] for r in rows.values()]
            print(mode,key,min(counts),max(counts))
    file=Path('evaluation/probes/seeds.json')
    if file.exists():
        previous=json.loads(file.read_text())
        for seed,record in rows.items():
            for mode,metrics in record.items():
                for key in ('chronological','combinations','correct','ties'):
                    assert previous[seed][mode][key]==metrics[key]
    else:
        file.write_text(json.dumps(rows,indent=2)+'\n')
