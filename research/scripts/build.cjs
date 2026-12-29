const fs=require("fs"),ts=require("../frontend/node_modules/typescript");
const read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),nm="frontend/node_modules/",path='frontend/public/models/expressions/';
const assets=Object.fromEntries(fs.readdirSync(path).filter(n=>/\.(png|bin)$/.test(n)).sort().map(n=>[n,fs.readFileSync(path+n).toString('base64')]));
if(Object.keys(assets).length!==27)throw Error('Restore the rig with scripts/unpack_rig.py first.');
const d='evaluation/twins/',rows=Object.fromEntries(json(d+'cases.json').map(r=>[r.id,r]));
for(const m of ['pilot','control'])for(let i=0;i<8;i++)for(const r of json(d+i+'-'+m+'.json').rows)rows[r.id][m]=r.raw;
let code='/* '+read(nm+'react/LICENSE')+'\n'+read(nm+'react-dom/LICENSE')+' */\n'+read(nm+'react/umd/react.production.min.js')+'\n'+read(nm+'react-dom/umd/react-dom.production.min.js')+'\n';
code+='const assets='+JSON.stringify(assets)+';\nconst rows='+JSON.stringify(rows)+',models='+JSON.stringify(json('evaluation/probes/order.json'))+',scores='+JSON.stringify(json(d+'results.json'))+';\n';
code+='const {useState,useRef,useEffect}=React;function localAsset(name){return new Response(Uint8Array.from(atob(assets[name]),x=>x.charCodeAt(0)),{headers:{"Content-Type":name.endsWith(".png")?"image/png":"application/octet-stream"}})}\n';
let src=read('frontend/src/lib/expressions.ts').replace('await fetch(path+name,{signal})','localAsset(name)').replace('export async','async')+'\n'+read('frontend/src/app/components/RemStage.tsx').split('const clamp=')[1].replace('export default function','function').replace(/^/,'const clamp=').replace('<Legacy {...props}/>','<div className="avatar-status">WebGL 2 unavailable. The experiment still works.</div>')+'\n'+['dialogue.ts','audio.ts','voice.tsx','notebook.tsx','reader.tsx','room.tsx','counter.tsx','journal.tsx','story.tsx'].map(n=>read('scripts/'+n)).join('\n');
const out=ts.transpileModule(src.replace('export type','type'),{reportDiagnostics:true,fileName:'story.tsx',compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020}});
if(out.diagnostics.length)throw Error(JSON.stringify(out.diagnostics));
code+='/* '+read(nm+'three/LICENSE')+' */\nconst THREE=(function(exports){'+read(nm+'three/build/three.cjs')+';return exports})({});\n'
code+=out.outputText;new (require('node:vm').Script)(code);
const pages=[0,1,2,3,4].map(i=>'app/page-'+i+'.png'),pdf='REM-Preference-Memory.pdf'
const css=read('scripts/story.css')
const pageStart='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>REM · Until the Last Train · Preference memory</title>'
const body='</head><body><div id="root"></div>'
const arts=['cafe','player','rem','faces','table','bar']
function refs(paths,file,inline=false){
const art=Object.fromEntries(arts.map(n=>[n,inline?'data:image/png;base64,'+fs.readFileSync('../art/'+n+'.png').toString('base64'):'art/'+n+'.png']))
return 'const art='+JSON.stringify(art)+';\n'+ 'const paperPages='+JSON.stringify(paths)+',paperPDF='+JSON.stringify(file)+';\n'}
fs.writeFileSync('../app/cafe.js',refs(pages,pdf)+code)
fs.writeFileSync('../app/cafe.css',css)
fs.writeFileSync('../index.html',pageStart+'<link rel="stylesheet" href="app/cafe.css">'+body+'<script src="app/lines.js"></script><script src="app/cafe.js"></script></body></html>')
if(process.argv[2]){
 const url=(n,mime)=>'data:'+mime+';base64,'+fs.readFileSync('../'+n).toString('base64')
 fs.writeFileSync(process.argv[2],pageStart+'<style>'+css+'</style>'+body+'<script>'+read('../app/lines.js')+refs(pages.map(n=>url(n,'image/png')),url(pdf,'application/pdf'),true)+code.replaceAll('</script','<\\/script')+'</script></body></html>')
}
