"""Offline, exploratory link prediction. Run from research/. No model downloads."""
from pathlib import Path
import json,os
os.environ["HF_HUB_OFFLINE"]="1"
os.environ["TOKENIZERS_PARALLELISM"]="false"
from sentence_transformers import SentenceTransformer
import numpy as np,torch
torch.set_num_threads(2)
d=Path('evaluation')
revision='1110a243fdf4706b3f48f1d95db1a4f5529b4d41'
model=SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2',revision=revision,local_files_only=True,device='cpu')
original=json.loads((d/'twins/cases.json').read_text())
swaps=sum(json.loads((d/'probes/word_swap.json').read_text()).values(),[])
rows=original+swaps
x=model.encode([r['memory'] for r in rows],normalize_embeddings=True,show_progress_bar=False)
report={'model':'all-MiniLM-L6-v2','revision':revision,'task':'link only','splits':{}}
for name,start in [('original',0),('word_swap',32)]:
    predictions={}
    for i in range(start,start+32):
        key=rows[i]['id']
        similarity=[]
        for label in '01':
            idx=[j for j,r in enumerate(original) if r['id'][0]!=key[0] and r['id'][-1]==label]
            assert len(idx)==14
            centroid=x[idx].mean(0)
            similarity.append(float(x[i]@centroid/np.linalg.norm(centroid)))
        predictions[key]=str(np.argmax(similarity))
    good=[k for k,v in predictions.items() if k[-1]==v]
    result=dict(correct=len(good),both=sum(k[:-1]+'1' in good for k in good if k.endswith('0')),predictions=predictions)
    print(name,result['correct'],result['both'])
    report['splits'][name]=result
(d/'probes/minilm.json').write_text(json.dumps(report,indent=2)+'\n')
