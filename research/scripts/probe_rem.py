"""Post hoc audits. Run from rem-companion after score_twins and diagnose_twins."""
import ast, csv, json, itertools, collections, re, runpy
from pathlib import Path
d=Path('evaluation/twins')
old=runpy.run_path("scripts/diagnose_twins.py")
data=old["cases"]
trace=list(csv.DictReader((d/"trace.csv").open()))
out=Path("evaluation/probes")
out.mkdir(exist_ok=True)
def write(file,value):
    (out/file).write_text(json.dumps(value,indent=2,ensure_ascii=False)+'\n')
report={}
def opposite(g): return 'instant' if g=='wait' else 'wait'
def action(r):
    g,s,t,o=[None if v=='none' else v for v in r]
    return [o or t or g,s or g]
def edited(r,v):
    return action([v,r[1],r[2],'none'])
for method in ('pilot','control'):
    repairs={}
    for field in ((),(1,),(2,),(1,2),(0,3),(0,1,2,3)):
        full=collections.Counter()
        dest=collections.Counter()
        for c in data:
            key=c['id']
            r=ast.literal_eval(next(row['record'] for row in trace if row['id']==key and row['method']==method))
            gold=c['gold']
            for j in field:r[j]=gold[j]
            new=opposite(gold[0])
            expected=[action(gold),edited(gold,new)]
            observed=[action(r),edited(r,new)]
            full[key[:-2]]+=observed==expected
            dest[key[:-2]]+=all(x[0]==y[0] for x,y in zip(observed,expected))
        repairs['+'.join('GSDO'[j] for j in field) or 'raw']=dict(histories=sum(full.values()),pairs=sum(x==2 for x in full.values()),destination_pairs=sum(x==2 for x in dest.values()))
    report[method]=repairs
# Exhaust all states with a defined shared timing. Compare possible observations.
modes=['wait','instant']
values=modes+['none']
states=list(itertools.product(modes,values,values,values))
def audit(states):
    def groups(n):
        return len({tuple(action(r)+sum([edited(r,v) for v in modes[:n]],[])) for r in states})
    # Privileged intervention uses reference g. Compare collisions within a fixed reference.
    return [len(states),groups(0),groups(1),groups(2)]
report['classes']={'all':audit(states),'no_once':audit([r for r in states if r[3]=='none'])}
for g in modes:
    pool=[r for r in states if r[0]==g]
    for once in [True,False]:
        rows=[r for r in pool if once or r[3]=='none']
        report['classes'][g+str(once)]=[len(rows),len({tuple(action(r)) for r in rows}),len({tuple(action(r)+edited(r,opposite(g))) for r in rows}),len({tuple(action(r)+edited(r,opposite(g))+edited(r,g)) for r in rows})]
# Word-count collision controls. Two candidate policies occur in both utterances.
# Which is selected varies by order. The first option is correct in half the pairs.
templates=[
("I want {}. Please don't use {}.","the usual setting for crosswords","a separate rule for crosswords at today's timing"),
("I considered {}. I decided on {}.","letting chord practice follow future changes","keeping chord practice fixed at this timing"),
("Use {} instead of {}.","the shared routine for baking club","a fixed routine for baking club at this speed"),
("Forget {}. Let's go with {}.","linking code review to the default","holding code review at the current pace"),
("I'm choosing {} over {}.","the changing default for trivia","a permanent setting for trivia at today's pace"),
("I ruled out {}. Please use {}.","the general rule for watercolors","a separate rule for watercolors at this timing"),
("Yes to {}. No to {}.","letting endgames change with the default","keeping endgames at today's pace"),
("I was thinking about {}. Actually, I prefer {}.","having mock interviews track the general setting","having mock interviews keep this timing permanently")]
pairs={}
for c in data:
    domain,g,pin=map(str,c['id'].split('-'))
    j=int(domain)
    form,a,b=templates[j]
    first=int(pin)^(j%2)
    msg=c['memory'].rsplit('User:',1)[0]+'User: '+form.format(*([a,b] if not first else [b,a]))
    case={**c,'memory':msg}
    training=[x for x in data if x['id'].split('-')[0]!=domain]
    guess=old['classify'](training,case,2)
    pairs.setdefault(c['id'][:-2],[]).append(dict(**case,unigram=guess))
for a,b in pairs.values():
    assert sorted(old['tokens'](a))==sorted(old['tokens'](b))
    assert a['unigram']==b['unigram'] and a['gold']!=b['gold']
report['word_swap']=dict(pairs=len(pairs),correct=sum(x['unigram']==x['id'][-1] for pair in pairs.values() for x in pair),complete=sum(all(x['unigram']==x['id'][-1] for x in pair) for pair in pairs.values()))
write('word_swap.json',pairs)
write('audit.json',report)
print(json.dumps(report,indent=2))
