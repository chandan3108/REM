"""Memory retrieval after parsing. Python 3.10+, no external packages."""
from itertools import permutations
from math import exp,fsum
from random import Random
from pathlib import Path
import json
# Each of three activities occurs twice. A newer instruction supersedes the old one.
histories=sorted(set(permutations('AABBCC')))
orders=list(permutations(range(6)))
identity=orders[0]
tasks=[(h,q) for h in histories for q in 'ABC']
def features(h,q,order):
    return [(int(h[t]==q),t,k) for k,t in enumerate(order)]
def attention(x,w):
    z=[sum(a*b for a,b in zip(f,w)) for f in x]
    high=max(z)
    u=[exp(v-high) for v in z]
    total=fsum(u)
    return [a/total for a in u]
def train(mode,seed):
    # Supervision is the latest matching event. No language model or test labels.
    rng=Random(seed)
    w=[0.,0.,0.]
    for _ in range(3500):
        h,q=rng.choice(tasks)
        order=rng.choice(orders) if mode=='shuffled' else identity
        x=features(h,q,order)
        target=order.index(max(i for i,name in enumerate(h) if name==q))
        probs=attention(x,w)
        for j in range(2 if mode=='timestamp' else 3):
            w[j]+=.15*(x[target][j]-fsum(a*f[j] for a,f in zip(probs,x)))
    return w
def test(w):
    hits=flips=total=clean=ties=0
    worst=0.
    for h,q in tasks:
        target=max(i for i,name in enumerate(h) if name==q)
        ref=attention(features(h,q,identity),w)
        pick=ref.index(max(ref))
        clean+=pick==target
        for order in orders:
            probs=attention(features(h,q,order),w)
            winner=max(probs)
            tie=sum(abs(v-winner)<1e-12 for v in probs)>1
            ties+=tie
            selected=order[probs.index(winner)]
            hits+=selected==target and not tie
            flips+=selected!=pick or tie
            worst=max(worst,max(abs(probs[k]-ref[t]) for k,t in enumerate(order)))
            total+=1
    return dict(weights=w,chronological=clean,combinations=total,correct=hits,changed=flips,ties=ties,max_weight_drift=worst)
def main():
    assert len(tasks)==270 and len(orders)==720
    results={}
    for mode in ('position','shuffled','timestamp'):
        results[mode]=test(train(mode,7123))
        print(mode,results[mode],flush=True)
    assert results['timestamp']['max_weight_drift']<1e-12
    assert results['timestamp']['changed']==0
    # Positive control: change which of the two instructions is newer without
    # moving the text. Negative control: all consistent one-to-one renamings.
    for name,metrics in results.items():
        w=metrics['weights']
        renamed=switched=0
        def winner(x):
            p=attention(x,w)
            return p.index(max(p)) if sum(abs(v-max(p))<1e-12 for v in p)==1 else None
        for h,q in tasks:
            base=features(h,q,identity)
            for names in permutations('XYZ'):
                rename=dict(zip('ABC',names))
                changed=features([rename[k] for k in h],rename[q],identity)
                assert changed==base
                renamed+=winner(changed)==winner(base)
            earlier,later=[i for i,a in enumerate(h) if a==q]
            edited=base.copy()
            edited[earlier]=(1,later,earlier)
            edited[later]=(1,earlier,later)
            switched+=winner(base)==later and winner(edited)==earlier
        metrics['rename_same']=renamed
        metrics['newer_wins_after_time_swap']=switched
        print(name,renamed,switched)
    assert results['timestamp']['newer_wins_after_time_swap']==270
    Path('evaluation/probes/order.json').write_text(json.dumps(results,indent=2)+'\n')
if __name__=='__main__':main()
