"""Post hoc checks for paper tables and a text-only shortcut audit. Run after score_twins."""
import csv,json,ast,math,re,collections,itertools
from pathlib import Path
d=Path('evaluation/twins')
cases=json.loads((d/'cases.json').read_text())
records=list(csv.DictReader((d/'trace.csv').open()))
summary={}
for m in ['pilot','control']:
    rs=[r for r in records if r['method']==m]
    src=set();dst=set();early=0
    for r in rs:
        k=r['id']
        a,y=map(ast.literal_eval,(r['after'],r['expected']))
        if a[1]!=y[1]:src.add(k)
        if a[0]!=y[0]:dst.add(k)
        early+=a[0]=='instant' and y[0]=='wait'
    summary[m]=dict(source=len(src),destination=len(dst),overlap=len(src&dst),early=early,
        linked_correct=16-sum(k.endswith('-0') for k in dst),fixed_correct=16-sum(k.endswith('-1') for k in dst),
        destination_pairs=16-len({k[:-2] for k in dst}))
def tokens(c):
    return re.findall('[a-z]+',c['memory'].lower())
def classify(train,c,index):
    docs=collections.defaultdict(collections.Counter)
    for row in train:
        docs[row['id'].split('-')[index]].update(tokens(row))
    vocab=set.union(*(set(count) for count in docs.values()))
    def score(label):
        counts=docs[label]
        return sum(math.log((counts[t]+1)/(counts.total()+len(vocab))) for t in tokens(c) if t in vocab)
    return max(sorted(docs),key=score)
# Class priors are balanced. No tuning. At prediction time only dialogue words enter.
passed=collections.Counter();initial=updated=link=0
for c in cases:
    domain,g,pin=c['id'].split('-')
    train=[r for r in cases if r['id'].split('-')[0]!=domain]
    assert len(train)==28
    guess=classify(train,c,1)
    hold=classify(train,c,2)
    initial+=guess==g
    link+=hold==pin
    opposite='instant' if g=='wait' else 'wait'
    updated+=(guess if hold=='1' else opposite)==(g if pin=='1' else opposite)
    passed[domain,g]+=guess==g and hold==pin
summary['unigram_nb']=dict(initial=initial,updated=updated,link=link,pairs=sum(n==2 for n in passed.values()))
print(summary)
(d/'diagnostics.json').write_text(json.dumps(summary,indent=2)+'\n')
