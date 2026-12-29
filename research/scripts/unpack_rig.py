"""Restore the 27 web assets from the local demo for a captioned rebuild."""
import base64,json,re
from pathlib import Path
a=json.loads(Path('../app/cafe.js').read_text().split('const assets=',1)[1].split(';',1)[0])
assert set(a)=={'rig.bin'}|{str(i)+'.png' for i in range(26)}
dest=Path('frontend/public/models/expressions')
dest.mkdir(exist_ok=False,parents=True)
for k,v in a.items():(dest/k).write_bytes(base64.b64decode(v,validate=True))
