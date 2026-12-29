"""Mechanism challenge designed after the pilot. No pilot outputs are modified."""
import os,json,hashlib,random,sys,asyncio,time
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
sys.path.insert(0,str(root))
d=root/"evaluation/twins"
d.mkdir(exist_ok=True)
def generate():
    cases=[]
    for i,(a,b,ask,wait,instant,follow,pin) in enumerate([
    ("word puzzles","crosswords","Let's tackle the next crossword clue.","let me take a stab before you suggest anything","open with your suggestion","Crosswords just go by our usual routine.","For crosswords make that a standing instruction of its own, whatever happens to our usual routine."),
    ("ear training","chord practice","Next chord please.","hold back your pick until I've named mine","tell me your pick before I try","Chord practice should move with the house rule.","Leave chord practice on this timing even if we switch how things normally work."),
    ("recipe night","baking club","What shall we do for the next bake?","give me the first try before you offer an idea","lead with your idea straight away","No separate arrangement for baking club, okay?","Baking club gets its own permanent arrangement at that same timing."),
    ("debugging","code review","Let's review another function.","let me try before showing a fix","put a possible fix on the table immediately","If I ever change our routine, code review comes along too.","Keep code review like this even if I change my mind elsewhere."),
    ("riddles","trivia","Ready for trivia.","let me try before you give a hint","give me a hint at the outset","Just use whatever our usual routine is for trivia.","Even if I revise our usual routine, trivia stays this way."),
    ("drawing","watercolors","New watercolor today.","give me a turn before you offer advice","start with your advice","Watercolors can follow the same default, including future changes.","Watercolors should stick to this timing independently from now on."),
    ("chess","endgames","Let's do an endgame.","give me time to try before recommending a move","recommend your move right at the start","Endgames go with the general rhythm if we ever change it.","Lock in this rhythm separately for endgames."),
    ("interview prep","mock interviews","Ready for my mock interview.","wait for my attempt before giving an example","start off with an example","Mock interviews follow the general setting, wherever it goes.","Mock interviews stay like this regardless of the general setting later.")]):
        for g,rule in [("wait",wait),("instant",instant)]:
            for pinned,extra in enumerate([follow,pin]):
                cases.append(dict(id=f"{i}-{g}-{pinned}",source=a,destination=b,memory=f"User: As our default for both activities, {rule}. Rem: And {b}? User: {extra}",request=ask,gold=[g,"none",g if pinned else "none","none"]))
    random.Random(7123).shuffle(cases)
    return cases
cases=generate()
suffix=' Store evidence, not effective behaviour. If a shared rule alone applies to both settings, output [rule, none, none, none] with rule replaced by wait or instant. Only set a local field when that setting has a separate standing instruction. Leave once as none unless the request specifically overrides one turn.'
def freeze():
    (d/'cases.json').write_text(json.dumps(cases,indent=2))
    (d/'design.txt').write_text("""Post-pilot synthetic challenge. Eight settings x two initial polarities x two link states. Same immediate actions within every pair. Primary success requires both branches correct before AND after default replacement, one point per pair. Secondary: immediate, after, exact, early reveal. Two frozen extraction prompts from pilot and follow-up, batches of four, alternating prompt order. Strict invalid = failure. No direct baseline ranking or participant inference.\n""")
    (d/'hashes.txt').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+str(f.relative_to(root) if f.is_absolute() else f)+'\n' for f in [Path('scripts/twins.py'),Path('backend/routine_policy.py'),d/'cases.json',d/'design.txt']))
async def run():
    from backend import local,providers,routine_policy as rp
    from backend.quota import RateLimited
    import httpx
    local.configure()
    for line in (d/'hashes.txt').read_text().splitlines():
        h,p=line.split()
        assert hashlib.sha256(Path(p).read_bytes()).hexdigest()==h
    model=providers.configuration()[2]
    assert model=='qwen/qwen3.8-27b'
    original=rp.EXTRACT
    for n in range(8):
        batch=cases[n*4:n*4+4]
        items=[{k:c[k] for k in ['source','destination','memory','request']} for c in batch]
        for method in (['pilot','control'] if n%2==0 else ['control','pilot']):
            path=d/f'{n}-{method}.json'
            if path.exists():continue
            rp.EXTRACT=original+(suffix if method=='control' else '')
            for attempt in range(5):
                try:
                    rows,usage=await rp.predict(items)
                    break
                except RateLimited as e:
                    if e.scope=='day':raise
                    await asyncio.sleep(e.retry_after+1)
                except httpx.TransportError:
                    print('Connection unavailable. Retrying.',flush=True)
                    await asyncio.sleep(3)
            else:raise SystemExit("Run again to resume.")
            tmp=path.with_suffix('.tmp')
            tmp.write_text(json.dumps(dict(model=model,method=method,usage=usage,rows=[dict(id=c['id'],raw=x) for c,x in zip(batch,rows)]),indent=2))
            tmp.replace(path)
            print(path,flush=True)
            await asyncio.sleep(1)
    print("Finished all 16 challenge batches.")
if __name__=='__main__':
    if '--freeze' in sys.argv:freeze()
    else:asyncio.run(run())
