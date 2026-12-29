/* Check the same content used in the game, independent of a particular browser. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8')
const context=vm.createContext({})
const source=read('../app/lines.js')+'\n'+read('scripts/dialogue.ts')+'\n'+read('scripts/voice.tsx').split('function clipFor(').at(-1).replace(/^/,'function clipFor(')
vm.runInContext(source+'\nthis.bank=bank;this.lines=lines',context)
const clips=context.bank, all=new Set()
for(const id of ['curve','chocolate','star','milk','time'])assert.ok(clips[id],id)
let tests=0
for(let p=0;p<4;p++)for(let fixed of [true,false])for(let pets of [0,1,2,3])for(let music of [true,false]){
 const g={name:'TEST',p,fixed,pets,played:music,music,s:2}
 for(let scene of ['welcome','photo','cup1','brew1','ask','change','cup2','brew2','finale','cat','cake','bell','record','blocked','talk']){
  const ls=context.lines(g,scene)
  assert.ok(ls.length)
  for(let l of ls){
    if(/^[~>]/.test(l))continue
    const id=context.clipFor(l)
    assert.ok(id,'Missing caption for '+scene+' / '+l)
    all.add(id);tests++
  }
 }
}
console.log(Object.keys(clips).length+' captions, '+tests+' checked dialogue occurrences, '+all.size+' unique dialogue lines')

const notebook=read('scripts/notebook.tsx')
vm.runInContext(notebook.slice(notebook.indexOf('function decide'),notebook.indexOf('function Cup'))+';this.decide=decide;this.retrieve=retrieve',context)
for(const fixed of [true,false]){
 const record={gold:['wait','none',fixed?'wait':'none','none']}
 assert.equal(context.decide(record,'gold',false).join(),'wait,wait')
 assert.equal(context.decide(record,'gold',true).join(),fixed?'wait,instant':'instant,instant')
}
context.topics=[0,1,2,0,2,1]
const models=JSON.parse(read('evaluation/probes/order.json'))
for(const [k,m] of Object.entries(models)){
 const result=(order,swap)=>context.retrieve(m.weights,order,['A','B','C'],swap).id
 assert.equal(result([0,1,2,3,4,5],false),3)
 assert.equal(result([3,1,2,4,5,0],false),k==='position'?0:3)
 assert.equal(result([0,1,2,3,4,5],true),k==='position'?-1:0)
}
console.log('Both hint rules and the three interactive readers passed.')
