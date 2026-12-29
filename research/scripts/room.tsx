// Screen landmarks in the 1600 x 900 painted room and their floor approach points.
const places={
 rem:['Talk to REM',1094,345,997,711,161,218],photo:['Window table',232,570,451,717,172,143],
 cups:['Cup shelf',1380,221,1148,748,181,97],brew:['Espresso machine',1363,352,1240,771,220,132],
 cat:['Pet Miso',1391,670,1257,825,132,109],record:['Record player',1529,701,1220,867,126,118],
 cake:['Shortcake',810,333,678,609,124,118],bell:['Ring the bell',1247,472,1124,707,96,98]
}
const cap=(x,a,b)=>Math.max(a,Math.min(x,b))
function sprite(ctx,img,x,y,size,dir,step){
 if(!img.naturalWidth)return
 const frame=[0,1,0,2][step%4],row=dir===2?2:dir===0?0:1
 ctx.save();ctx.translate(Math.round(x),Math.round(y));if(dir<0)ctx.scale(-1,1)
 ctx.drawImage(img,frame*362,[0,472,941][row],362,[458,455,480][row],-size*.395,-size,size*.79,size*1.05)
 ctx.restore()
}
function World({state,busy,onUse,home,artwork}){
 const canvas=useRef(null),live=useRef(null),travel=useRef(null),[near,setNear]=useState('')
 const goal=phases[state.s][3]
 live.current={busy,state,onUse,home,goal,near}
 useEffect(()=>{
 let coming=0;const c=canvas.current,ctx=c.getContext('2d'),held=new Set()
 const rem=new Image(),boy=new Image()
 boy.src=art.player;rem.src=art.rem
 const floorCamera=new THREE.OrthographicCamera(-800,800,450,-450,1,5000)
 floorCamera.position.set(0,1100,1905.256);floorCamera.lookAt(0,0,0);floorCamera.updateMatrixWorld()
 const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),ray=new THREE.Raycaster()
 function ground(x,y){ray.setFromCamera(new THREE.Vector2(x/800-1,1-y/450),floorCamera);return ray.ray.intersectPlane(plane,new THREE.Vector3())}
 const hero=new THREE.Object3D(),girl=new THREE.Object3D()
 hero.position.copy(ground(796,819));girl.position.copy(ground(1094,565))
 function screen(actor){const q=actor.position.clone().project(floorCamera);return [800+q.x*800,450-q.y*450]}
 let path=[],queued='',dir=2,frame=0,prev=0,raf,foot=0,lastNear='',rx=1094,oldStage=-1
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 function top(x){return x<695?Math.max(547,715-(x-424)*.67):x<899?607+(x-695)*.33:695+(x-899)*.214}
 const legal=(x,y)=>[cap(x,420,1260),cap(y,top(cap(x,420,1260)),870)]
 function walk(x,y,k=''){
 const [px,py]=screen(hero);let [tx,ty]=legal(x,y)
 path=[];queued=k
 if(Math.min(px,tx)<910&&Math.max(px,tx)>690&&Math.min(py,ty)<785)path.push(ground(720,790))
 path.push(ground(tx,ty))
 }
 travel.current=(k)=>walk(places[k][3],places[k][4],k)
 function land(e){if(live.current.busy)return;let r=c.getBoundingClientRect();walk(1600*(e.clientX-r.left)/r.width,900*(e.clientY-r.top)/r.height)}
 function key(e){
 if(live.current.busy||e.altKey||e.ctrlKey||e.metaKey)return
 const k=e.key.toLowerCase()
 if(k==='e'){e.preventDefault();if(!e.repeat)travel.current(live.current.near||live.current.goal);return}
 if(['w','s','a','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
 e.preventDefault();held.add(k);path=[];queued=''
 }}
 const release=e=>held.delete(e.key.toLowerCase()),clear=()=>held.clear()
 c.addEventListener('pointerdown',land);window.addEventListener('keydown',key);window.addEventListener('keyup',release);window.addEventListener('blur',clear)
 function tick(t){
 raf=requestAnimationFrame(tick);if(t-prev<32)return
 const dt=Math.min((t-prev)/1000,.075);prev=t
 const {busy,state,onUse,home,goal}=live.current
 if(busy){clear();path=[];queued='';if(!home&&oldStage===state.s)return}
 if(oldStage!==state.s){coming=0;oldStage=state.s;lastNear='-';if(home){dir=2;rx=1094;hero.position.copy(ground(788,824))}}
 let [px,py]=screen(hero),dx=0,dy=0
 const down=(a,b)=>+(held.has(a)||held.has(b))
 if(!busy){
 dx=down('d','arrowright')-down('a','arrowleft');dy=down('s','arrowdown')-down('w','arrowup')
 if(path.length){
 let [gx,gy]=screen({position:path[0]});dx=gx-px;dy=gy-py
 if(Math.hypot(dx,dy)<=dt*495+1){
 hero.position.copy(path.shift());dx=dy=0
 if(!path.length&&queued){let k=queued;queued='';dir=k==='photo'?-1:k==='cat'||k==='record'?1:2;onUse(k)}
 }}
 if(dx||dy){
 let step=Math.min(path.length?Math.hypot(dx,dy):Infinity,dt*(path.length?495:363))/Math.hypot(dx,dy)
 let [x,y]=legal(px+dx*step,py+dy*step)
 if(!path.length&&y>py+30&&dy<=0){x=px;y=py}
 hero.position.copy(ground(x,y));dir=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):dy>0?0:2;foot+=dt*8
 }else foot=0
 const close=Object.keys(places).filter(k=>{if(state.s===7&&k==="rem")return false;const a=places[k];return Math.hypot(px-a[3],py-a[4])<94})
 const nearest=close.includes(goal)?goal:close.sort((i,j)=>Math.hypot(px-places[i][3],py-places[i][4])-Math.hypot(px-places[j][3],py-places[j][4]))[0]||''
 if(nearest!==lastNear){lastNear=nearest;setNear(nearest)}
 }
 ctx.clearRect(0,0,1600,900)
 // Behind the bar, REM walks over to the grinder or pastry case.
 if(state.s===7){
 coming=reduce?1:Math.min(1,coming+dt/2.1)
 // Exit beside the pastry case, then walk over to the window booth.
 const side=coming<.48,rx=side?1005-coming*720:659-(coming-.48)*283,ry=side?531:531+225*(coming-.48)
 const size=296
 ctx.save()
 if(side){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1180,0);ctx.lineTo(1180,428);ctx.lineTo(920,410);ctx.lineTo(870,301);ctx.lineTo(759,311);ctx.lineTo(698,407);ctx.lineTo(698,900);ctx.lineTo(0,900);ctx.closePath();ctx.clip()}
 sprite(ctx,rem,rx,ry,size,coming<1?-1:0,coming<1?Math.floor(t/125):0);ctx.restore()
 }else{
 const dest=home||reduce?1094:queued==='cake'?994:queued==='brew'||state.s===6?1180:1094+Math.sin(t/2400)*27
 const stride=cap(dest-rx,-dt*180,dt*180);rx+=stride
 girl.position.copy(ground(rx,565+.14*(rx-1094)));const [ax,ay]=screen(girl)
 ctx.save();ctx.beginPath();ctx.moveTo(850,0);ctx.lineTo(1400,0);ctx.lineTo(1400,477);ctx.lineTo(850,401);ctx.closePath();ctx.clip()
 sprite(ctx,rem,ax,ay,339,Math.abs(stride)>2?Math.sign(stride):0,Math.abs(stride)>2?Math.floor(t/128):0);ctx.restore()
 }
 ;[px,py]=screen(hero)
 ctx.fillStyle='#1d0b246b';ctx.beginPath();ctx.ellipse(px,py,81,15,0,0,Math.PI*2);ctx.fill()
 if(path.length){let [gx,gy]=screen({position:path[path.length-1]});ctx.strokeStyle='#ffde92';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(gx,gy,16,7,0,0,7);ctx.stroke()}
 sprite(ctx,boy,px,py,253+(py-600)*.17,dir,Math.floor(foot))
 }
 tick(0)
 return()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',key);window.removeEventListener('keyup',release);window.removeEventListener('blur',clear);c.removeEventListener('pointerdown',land)}
 },[])
 return <div className={"world phase"+state.s}>
 <img src={art.cafe} className="backdrop" alt="Rainy station café, window booth on the left and espresso counter on the right."/>
 <div className="glass"><div className="passing"/>{Array.from({length:60},(_,i)=><i key={i} style={{left:(i*31.43%100)+'%',animationDelay:-i*.31+'s',animationDuration:(.65+i%7*.12)+'s'}}/>)}</div>
 <div className="warm"/><canvas width="1600" height="900" ref={canvas}/>
 {state.music&&<em className="notes">♫</em>}
 {!busy&&Object.entries(places).filter(([k])=>state.s!==7||k!=="rem").map(([k,[name,x,y,tx,ty,w,h]])=><button key={k} aria-label={name} className={'spot '+(goal===k?'quest ':'')+(near===k?'near':'')} style={{left:x/16+'%',top:y/9+'%',width:w/16+'%',height:h/9+'%'}} onClick={()=>travel.current(k)}><i>{goal===k?k==='rem'?'♥':'✦':'✧'}</i><span>E　{name}</span></button>)}
 </div>
}
