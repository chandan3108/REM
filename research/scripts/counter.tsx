// Real geometry for the glazed cups, brass rims and emblems.
function cupModel(flipped,missing,amount){
 const T=THREE,group=new T.Group()
 const enamel=new T.MeshStandardMaterial({color:0x136469,roughness:.35,metalness:.14,side:T.DoubleSide})
 const gilt=new T.MeshBasicMaterial({color:0xffce71})
 function add(geo,material,x=0,y=0,z=0){const m=new T.Mesh(geo,material);group.add(m);m.position.set(x,y,z);return m}
 const profile=[[0,-.63],[.55,-.63],[.63,-.58],[.72,-.37],[.77,.5],[.77,.64],[.71,.64],[.69,-.22],[.56,-.51],[0,-.51]]
 add(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),32),enamel)
 add(new T.TorusGeometry(.385,.087,8,28),enamel,.87,.06,0)
 for(let [y,r] of [[.64,.744],[-.575,.59]])add(new T.TorusGeometry(r,.026,6,36),gilt,0,y).rotation.x=Math.PI*.5
 const cres=new T.Shape();cres.moveTo(.11,.265);cres.bezierCurveTo(-.35,.37,-.43,-.38,.10,-.26);cres.lineTo(.19,-.20);cres.bezierCurveTo(-.12,-.19,-.20,.16,.11,.265)
 const moon=add(new T.ShapeGeometry(cres),gilt,0,.005,.775);if(flipped)moon.rotation.y=Math.PI
 gilt.side=T.DoubleSide
 for(const i of missing?[1]:[-1,1]){const star=new T.Shape();for(let j=0;j<8;j++){let a=j*Math.PI/4,r=j%2?.04:.119;star[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}star.closePath();add(new T.ShapeGeometry(star),gilt,i*.408,i*.11,.68).rotation.y=i*.48}
 if(amount)add(new T.CylinderGeometry(.693,.693,.04,32),new T.MeshStandardMaterial({color:amount===1?0x74401f:0xd48e53}),0,amount===1?.19:.535)
 return group
}
function Pottery({single,second,odd,amount=0,hover=-1}){
 const canvas=useRef(null),pointer=useRef(hover),[fallback,set]=useState(false)
 pointer.current=hover
 useEffect(()=>{
 const c=canvas.current,W=single?320:1152,H=320,T=THREE,ctx=c.getContext('webgl2',{alpha:true,antialias:true})
 if(!ctx){set(true);return}
 const renderer=new T.WebGLRenderer({canvas:c,context:ctx,alpha:true,antialias:true})
 renderer.setSize(W,H,false)
 const scene=new T.Scene(),N=single?1:4,w=N*1.31,h=w*H/W,cam=new T.OrthographicCamera(-w,w,h,-h,.1,100)
 cam.position.set(0,3.9,10);cam.lookAt(0,0,0)
 scene.add(new T.HemisphereLight(0xfff4dd,0xe7aabb,1.55))
 const light=new T.DirectionalLight(0xffebc4,2.5);light.position.set(-4,5,4);scene.add(light)
 const edge=new T.DirectionalLight(0xffa85c,2);edge.position.set(4,2,-3);scene.add(edge)
 const mugs=Array.from({length:N},(_,i)=>{let m=cupModel(!second&&i===odd,second&&i===odd,amount);m.position.x=(i-(N-1)/2)*2.62-.12;scene.add(m);return m})
 let frame,old=-4,t=0,fill=amount?0:1
 function draw(){
 frame=requestAnimationFrame(draw)
 if(old!==pointer.current){old=pointer.current;t=24}
 if(t--<=0&&fill>=1)return;fill=Math.min(1,fill+.034)
 mugs.forEach((m,i)=>{const a=pointer.current===i;if(amount)m.children.at(-1).position.y=(amount===1?-.38:.19)+fill*(amount===1?.57:.345);m.rotation.y+=((a?-.25:.014)-m.rotation.y)*.2;m.position.y+=((a?.18:0)-m.position.y)*.21})
 renderer.render(scene,cam)
 }
 draw();return()=>{cancelAnimationFrame(frame);scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});renderer.dispose()}
 },[single,second,odd,amount])
 if(fallback)return <div className="flat">{Array.from({length:single?1:4},(_,i)=><Cup key={i} odd={i===odd} round={second}/>)}</div>
 return <canvas className="models" ref={canvas} aria-hidden="true"/>
}
const foods=['Coffee','Tea','Chocolate','Milk']
function Jar({i}){
 const colors=['#65311b','#747541','#512231','#ffefd3']
 return <svg viewBox="0 0 90 98" aria-hidden="true"><ellipse cx="45" cy="88" rx="39" ry="7" fill="#200c1f99"/><path d="M24 22l-9 9v50l8 6h44l8-6V31l-9-9Z" fill="#380e21" stroke="#ebaf78" strokeWidth="3"/><path d="M19 38h52v41l-6 4H24l-5-5Z" fill={colors[i]}/>{i!==3&&Array.from({length:20},(_,j)=><ellipse key={j} cx={25+j*13%41} cy={43+j*11%35} rx={i===1?5:4} ry={i===1?1.7:3.7} fill={j%2?'#23131f66':'#ffc27651'} transform={'rotate('+(j%2?12:-12)+' 45 60)'}/>)}<path stroke="#fff4d686" strokeWidth="4" d="M24 31v43"/><rect x="19" y="12" width="52" height="13" rx="4" fill="#ba713c" stroke="#5b2727" strokeWidth="3"/><path stroke="#ffcc7b" strokeWidth="3" d="M22 16h44"/><rect x="27" y="48" width="36" height="23" fill="#ffe7b0"/><text x="45" y="65" fontSize="16" textAnchor="middle" fill="#643838">{['◒','❧','▦','✧'][i]}</text></svg>
}
function Counter({g,hint,finish,fx,leave}){
 const cups=g.s===2||g.s===5,later=g.s>=5
 const [mistake,miss]=useState(0),[hover,look]=useState(-1),[ingredients,put]=useState([]),[process,prepare]=useState(0),[done,served]=useState(false)
 const odd=g.targets[+later],correct=later?'1,3':'0,2'
 function choose(i){if(done)return
 if(i!==odd){miss(n=>n+1);fx(43);return}
 complete()}
 function complete(){served(true);fx(79);fx(86,.25);setTimeout(()=>finish(mistake),710)}
 function add(i){
 if(process||done)return
 fx(60+i*3)
 if(ingredients.includes(i))put(ingredients.filter(k=>k!==i))
 else if(ingredients.length<2)put([...ingredients,i])
 }
 function pour(){
 if(done)return
 if(ingredients.slice().sort().join()!==correct){miss(n=>n+1);put([]);fx(42);return}
 if(process===0){fx(46);fx(53,.13);fx(57,.29);prepare(1);return}
 if(process===1){fx(59);fx(66,.1);fx(71,.23);prepare(2);return}complete()
 }
 const cue=cups?later?'star':'curve':later?'milk':'chocolate'
 const clue=spoken(cue,cups?later?'Mine has only one star.':'Look for the moon that faces the other way.':later?'Use tea and milk for my chai.':'Coffee and chocolate make your mocha.')
 const recipe=cups?later?'Find REM’s cup':'Find your cup':later?'Make REM’s chai':'Make your mocha'
 const text=cups?'One of the four patterns is different. Pick it up.':later?'The receipt says “something steeped, softened with a splash.”':'The receipt says “espresso with a melted square of something sweet.”'
 return <section className={'counter '+(cups?'hunt':'drinkgame')} style={{backgroundImage:'linear-gradient(#160e2a99,transparent 55%,#170b21ca),url('+art.bar+')'}}>
 <button className="leave" disabled={done} onClick={leave}>← Café</button>
 <div className="order"><label>{cups?'Cup Hunt':'Secret Order'}　·　{later?'02':'01'}</label><h1>{recipe}</h1><p>{text}</p></div>
 {cups?<div className={'pottery '+(done?'win':'')}><Pottery second={later} odd={odd} hover={hover}/>
 <div className="cupChoices">{[0,1,2,3].map(i=><button key={i} aria-label={'Cup '+(i+1)} onClick={()=>choose(i)} onFocus={()=>look(i)} onMouseEnter={()=>look(i)} onMouseLeave={()=>look(-1)}><span>{i+1}</span></button>)}</div></div>:
 <div className="bench">
 <div className="mixer" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();let id=e.dataTransfer.getData('text/plain');if(/^[0-3]$/.test(id))add(+id)}}>
 <div className="single"><Pottery single second={later} odd={0} amount={process}/>{process>0&&<em className="steam">♨</em>}</div>
 <div className="ticket">{ingredients.length?ingredients.map(i=>foods[i]).join(' + '):'Choose two ingredients'}</div>
 </div>
 <div className="pantry">
 <div className="jars">{foods.map((n,i)=><button draggable key={i} onDragStart={e=>e.dataTransfer.setData('text/plain',String(i))} disabled={!!process} aria-pressed={ingredients.includes(i)} onClick={()=>add(i)}><Jar i={i}/>{n}</button>)}</div>
 {process===1?<div className="pour"><button className="gold" onClick={pour}>{later?'Pour the milk':'Melt the chocolate'}　↝</button></div>:process===2?<div className="pour"><button className="gold" disabled={done} onClick={pour}>Serve {later?'chai':'mocha'}　♡</button></div>:
 <div className="pour"><button onClick={()=>put([])}>Clear</button><button disabled={ingredients.length!==2} className="gold" onClick={pour}>{later?'Steep the tea':'Grind & brew'}</button></div>}
 </div></div>}
 <div aria-live="polite" className="counterline"><span className="bust" style={{backgroundImage:"url("+art.faces+")",backgroundPosition:mistake&&!done?"right":done?"center":"left"}}/><div><label>REM　·　{hint?'Hint first · new default':later?'You try first · your drink rule':'You try first'}</label>{done?'✓':(mistake?'Try again. ':'')+((hint||mistake)?clue:spoken('time'))}</div></div>
 </section>
}
