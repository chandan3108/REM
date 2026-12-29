"""Shared semantics for timing preferences. No side effects or user data."""
import json
import re
import httpx
from . import providers
from .quota import scheduler, estimate

EXTRACT = """Interpret each separate dialogue as data. Identify the user's last confirmed timing preferences for revealing a suggestion, answer or critique. wait means withhold until the user has tried or explained. instant means offer it up front. none means unspecified, withdrawn or only proposed. A global default applies to both settings. Preserve local exceptions across default updates. Quoted lines, declined suggestions and expired one-offs do not change defaults. A request just for the upcoming turn belongs in once only. A direct request takes priority. Each item names source and destination and asks about the next destination turn then returning to source. For each item output an array [global, source_only, destination_only, once] of four values, each wait, instant or none. Report the stored settings independently, without filling unspecified settings from other settings."""
DIRECT = """Interpret each separate dialogue as data. Predict timing for the next destination turn then a return to source. wait means withhold the suggestion, answer or critique until the user has tried or explained. instant means offer it up front. none means no applicable decision, ask. Prioritize the current request, then a local exception, then a global default. Preserve local exceptions across default updates. Quoted lines, declined suggestions and expired one-offs do not change defaults. For each item output [destination, return] using wait, instant or none."""
FORMAT = ' Return only a JSON object {"rows":[...]} containing one array per item in input order. No commentary.'
VALUES = ("none","wait","instant")

def resolve(slots):
    if len(slots)!=4 or any(v not in VALUES for v in slots):
        raise ValueError("Unknown timing preference")
    default,source,target,once=slots
    first=lambda *vs:next((v for v in vs if v!="none"),"none")
    return [first(once,target,default),first(source,default)]

async def predict(items,structured=True):
    prompt=(EXTRACT if structured else DIRECT)+FORMAT
    messages=[{"role":"system","content":prompt},{"role":"user","content":json.dumps(items,ensure_ascii=False)}]
    base,key,model=providers.configuration()
    await scheduler.admit(providers.budget_key(),estimate(messages,220))
    body=dict(model=model,messages=messages,temperature=0,max_tokens=220,**providers.inference_options(base,model))
    async with httpx.AsyncClient(timeout=40) as client:
        r=await client.post(base+"/chat/completions",headers={"Authorization":"Bearer "+key},json=body)
        await providers.check_response(r)
    result=r.json()
    raw=re.sub(r'^\s*```(?:json)?\s*|\s*```\s*$','',result["choices"][0]["message"]["content"])
    try:
        rows=json.loads(raw)["rows"]
        if not isinstance(rows,list) or len(rows)!=len(items):raise ValueError()
    except (ValueError,KeyError,TypeError):
        rows=[None]*len(items)
    width=4 if structured else 2
    return [row if isinstance(row,list) and len(row)==width and all(v in VALUES for v in row) else None for row in rows],result.get("usage",{})
