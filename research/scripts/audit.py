"""Independent read-only scoring of inputs. Writes only audit.json and audit.csv."""
from pathlib import Path
from collections import Counter
import hashlib, csv, json, random
root=Path(__file__).resolve().parents[1]
d=root/"evaluation"
pilot=d/"transfer"
for line in (pilot/"frozen.txt").read_text().splitlines():
    path,sha=line.split()
    assert hashlib.sha256((root/path).read_bytes()).hexdigest()==sha
cases=json.loads((pilot/"cases.json").read_text())
rng=random.Random(231)
rng.shuffle(cases)
assert len(set(c["id"] for c in cases))==len(cases)==48
modes=["history","card","scoped"]
def decision(record):
    if not record:return None
    base,src,dest,once=[None if x=="none" else x for x in record]
    return [once or dest or base or "none",src or base or "none"]
def flip(record,new,truth,repair=False):
    if not record:return None
    target=[new,*record[1:3],"none"]
    if repair:
        for i in [1,2]:
            if truth[i]=="none":target[i]="none"
    return decision(target)
def load(folder):
    data={}
    for start in range(0,48,4):
        for mode in modes:
            batch=json.loads((folder/f"{start:02}-{mode}.json").read_text())
            assert batch["mode"]==mode and batch["model"]=="qwen/qwen3.8-27b"
            if folder!=pilot:
                assert batch["prompt_id"]=="c64ac430b44efeec3552fd581b86fe758dfaff9c1c5c8a13c63602e8902534f8"
            assert [r["id"] for r in batch["rows"]]==[c["id"] for c in cases[start:start+4]]
            for r in batch["rows"]:
                v=r["raw"]
                if v is not None:
                    assert isinstance(v,list) and len(v)==(4 if mode=="scoped" else 2)
                    assert set(v)<={"instant","wait","none"}
                    if folder!=pilot and mode!="scoped":v=v[::-1]
                data[r["id"],mode]=v
    return data
def run():
    original=load(pilot)
    report={"target_counts":dict(Counter(" ".join(c["expected"]) for c in cases))}
    import statistics,math
    timing=json.loads((d/"REM-Timing.json").read_text())
    events,frames=timing["onsets"],timing["frames"]
    absolute=[abs(e["open"]-e["at"])*1000 for e in events]
    p95=lambda v:sorted(v)[math.ceil(.95*len(v))-1]
    report["timing"]=dict(starts=len(events),median_ms=statistics.median(absolute),
        onset_p95_ms=p95(absolute),stop_p95_ms=p95([e["close"]-e["stop"] for e in events]),
        frame_p95_ms=p95([b-a for a,b in zip(frames,frames[1:])]),
        fps=(len(frames)-1)*1000/(frames[-1]-frames[0]))
    trace=[]
    for name,data in [("pilot",original),("control",load(d/"control"))]:
        result={}
        for m in modes:
            stats=Counter()
            paired=Counter()
            for c in cases:
                k,g,y=c["id"],c["gold"],c["expected"]
                assert decision(g)==y
                raw=data[k,m]
                pred=decision(raw) if m=="scoped" else raw
                prev=decision(original[k,m]) if m=="scoped" else original[k,m]
                hit=pred==y
                paired[c["pair"]]+=hit
                stats.update(valid=bool(raw),joint=hit,writing=hit and c["domain"]=="writing",music=hit and c["domain"]=="music",
                    premature=bool(pred and y[0]=="wait" and pred[0]=="instant"),changed=pred!=prev,
                    retained=hit and prev==y,gained=hit and prev!=y,lost=not hit and prev==y,
                    asymmetric_reverse=y[0]!=y[1] and pred==y[::-1])
                row=dict(run=name,id=k,method=m,expected=y,normalized=pred,correct=hit,slots="",gold=g,extra="",after="",target="",oracle="")
                if m=="scoped":
                    extra=[i for i in (1,2) if raw and raw[i]!="none" and g[i]=="none"]
                    stats.update(exact=raw==g,extra_local=bool(extra),masked=hit and raw!=g)
                    row.update(slots=raw,extra=extra)
                    if g[0]!="none":
                        new="instant" if g[0]=="wait" else "wait"
                        exp=flip(g,new,g)
                        actual=flip(raw,new,g)
                        oracle=flip(raw,new,g,True)
                        stats.update(eligible=1,initial=hit,after=actual==exp,survive=hit and actual==exp,
                            initial_with_extra=hit and bool(extra),oracle_survive=hit and oracle==exp)
                        row.update(after=actual,target=exp,oracle=oracle)
                trace.append(row)
            result[m]=dict(stats,pairs=sum(x==2 for x in paired.values()))
        report[name]=result
    saved=json.loads((d/"results.json").read_text())
    for m in modes:
        for key in ["joint","premature","valid","pairs","writing","music"]:
            assert report["pilot"][m][key]==saved["hosted"][m][key]
    assert report["pilot"]["scoped"]["exact"]==saved["slot_exact"]
    with (d/"audit.csv").open("w",newline="") as f:
        w=csv.DictWriter(f,fieldnames=trace[0])
        w.writeheader()
        w.writerows(trace)
    (d/"audit.json").write_text(json.dumps(report,indent=2)+"\n")
    print(report)
if __name__=="__main__":run()
