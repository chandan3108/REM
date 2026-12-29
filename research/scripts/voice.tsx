function voiceBus(){
 const ctx=new AudioContext(),ambient=ctx.createGain()
 ambient.connect(ctx.destination)
 return {ctx,ambient,resume(){ctx.resume().catch(()=>{})},close(){ctx.close()}}
}
function clipFor(line){return Object.keys(bank).find(k=>bank[k].text===line)}
function spoken(id,fallback=''){return bank[id]?.text||fallback}
