function soundscape(engine){
 const ac=engine.ctx,out=ac.createGain(),rain=ac.createGain()
 out.gain.value=.28;out.connect(engine.ambient);rain.connect(out);rain.gain.value=.1
 const buffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate)
 const a=buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 const source=ac.createBufferSource(),low=ac.createBiquadFilter();source.buffer=buffer;source.loop=true
 low.type='lowpass';low.frequency.value=2100;source.connect(low);low.connect(rain);source.start()
 function note(n,duration=.5,volume=.2,delay=0,type='sine'){
 let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.value=440*2**((n-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(volume,t+.018);v.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(v);v.connect(out);o.start(t);o.stop(t+duration+.01)
 }
 let b=0,play=false
 const chords=[[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[43,53,57,59,62],[36,52,55,59,62],[45,55,58,61,64],[38,53,57,60,65],[43,53,56,59,64]]
 function beat(){if(!play||ac.state!=='running')return
 let bar=Math.floor(b/3)%8,k=b%3,ch=chords[bar]
 if(k===0)note(ch[0],2.6,.36)
 else ch.slice(1).forEach((n,i)=>note(n,k===1?1.5:.84,.09,i*.022))
 let melody=[76,79,81,79,0,74,72,76,77,74,71,69,67,0,71,73,76,79,77,76,72,71,68,0][b%24];if(melody)note(melody,1.76,.14,.08);b++}
 const timer=setInterval(beat,746)
 return {note,music(on){play=on},enable(on){if(on){ac.resume().catch(()=>{});out.gain.value=.28}else out.gain.value=0},end(){clearInterval(timer);source.stop();out.disconnect()}}
}
