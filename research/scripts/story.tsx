function freshGame(){return {s:0,p:0,name:'',pets:0,played:false,music:false,fixed:null,targets:[Math.floor(Math.random()*4),Math.floor(Math.random()*4)],history:[]}}
function Photo(){return <div className="photo"><div style={{backgroundImage:'url('+art.table+')'}}/><em>23:32　♡　our first date</em></div>}
function Game(){
 const [g,save]=useState(freshGame),[mode,setMode]=useState('title'),[scene,show]=useState(''),[line,next]=useState(0),[notes,journal]=useState(-1),[paper,read]=useState(false),[audio,sound]=useState(false),[menu,open]=useState(false)
 const synth=useRef(null),home=mode==='title'||mode==='invite',finished=mode==='end'
 const [time,chapter,objective,target]=phases[g.s]
 const bus=useRef(null)
 const frozen=paper||menu||notes>=0
 function startAudio(){
  if(!window.AudioContext)return
  if(!bus.current){bus.current=voiceBus()}
  bus.current.resume()
 }
 const text=scene?lines(g,scene):[],current=text[line]||'',speaker=current.startsWith('>')?'You':current.startsWith('~')?'': 'REM'
 const take=mode==='talk'&&speaker==='REM'?clipFor(current):null
 const prompt=mode==='talk'&&scene==='ask'&&line===text.length-1,finale=scene==='finale'
 function update(data={},msg=''){const n={...g,...data};if(msg)n.history=[...g.history,[time,msg]];save(n)}
 function begin(k){next(0);show(k);setMode('talk')}
 function go(s,msg){update({s},msg);show('');setMode(s===8?'end':'walk')}
 function quiet(){if(!window.AudioContext)return;startAudio();if(!synth.current)synth.current=soundscape(bus.current);sound(!audio);synth.current.enable(!audio);synth.current.music(g.music)}
 function fx(p=72,d=0){if(audio)synth.current?.note(p,.44,.19,d)}
 function play(){setMode('invite')}
 function choose(b){update({fixed:b},b?'Always wait when making drinks.':'Let both activities follow the default.');begin('change')}
 function use(k){
 if(mode!=='walk'||frozen)return
 fx(69);if(g.s===7&&k==='photo')fx(57,.3)
 if(k===target){
 if(k==='rem')begin(g.s===0?'welcome':'ask')
 else if(k==='photo')begin(g.s===7?'finale':'photo')
 else setMode('counter')
 }else if(k==='cat'){update({pets:g.pets+1},g.pets?'Miso won your attention again.':'You made friends with Miso.');begin('cat')}
 else if(k==='record'){
 if(!audio)quiet()
 synth.current?.music(!g.music)
 update({music:!g.music,played:true},g.music?'You lifted the needle.':'You played your first-date waltz.');begin('record')
 }else if(['cake','bell'].includes(k)){if(k==='bell')fx(90,.12);begin(k)}
 else begin(k==='rem'?'talk':'blocked')
 }
 function advance(){
 if(frozen||mode!=='talk'||prompt)return
 fx(74)
 if(line<text.length-1){next(line+1);return}
 if(scene==='welcome')go(1,'One year later, you came back after closing.')
 else if(scene==='photo')go(2,'Wait for a first try in both activities.')
 else if(scene==='change')go(5,'The usual timing changed to instant hints.')
 else if(scene==='finale'){fx(83,.14);go(8,'You both let the last train go.')}
 else if(['cup1','cup2','brew1','brew2'].includes(scene))go(g.s+1,'')
 else {show('');setMode('walk')}
 }
 const activeRule={gold:['wait','none',g.fixed?'wait':'none','none']}
 const hint=decide(activeRule,'gold',g.s>=5)[g.s===3||g.s===6?0:1]==='instant'
 function finish(misses){update({},chapter+' · '+(hint?'Hint first':'Waited')+' · '+(misses+1)+' '+(misses?'tries':'try'));begin(g.s===2?'cup1':g.s===3?'brew1':g.s===5?'cup2':'brew2')}
 function fresh(){synth.current?.music(false);save(freshGame());setMode('title');next(0);open(false);show('');journal(-1);read(false)}
 useEffect(()=>()=>{synth.current?.end();bus.current?.close()},[])
 useEffect(()=>{const fn=e=>{
 if(e.key==='Escape'){if(paper)read(false);else if(notes>=0)journal(-1);else if(mode==='invite')setMode('title');else if(!home&&!finished&&mode!=='counter')open(!menu);return}
 if(frozen||e.repeat||e.target.matches('input,select,summary,textarea'))return
 if(e.target.matches('button')&&['Enter',' '].includes(e.key))return
 if(mode==='talk'&&['Enter',' ','e','E'].includes(e.key)){e.preventDefault();advance()}
 if(e.key.toLowerCase()==='j'&&mode!=='counter')journal(0)
 };window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)})
 const face=take==='loaf'?2:take==='regular'||take==='keys'||take==='challenge'||take==='cheek'?1:scene==='cat'&&g.pets>1||scene==='bell'?2:(g.p===1||g.p===3||scene==='cup2'||scene==='record')&&line%2===0?1:0
 const panel=mode==='talk'
 return <main className={'mode-'+mode}>
 <div className="frame" aria-hidden={frozen||undefined} inert={frozen?'':undefined}>
 <World state={g} home={home} busy={mode!=='walk'||frozen} onUse={use}/>
 {(finale||finished)&&<img className="backdrop finalpic" alt="REM at the window with two cups and a photograph" src={art.table}/>}
 {mode==='title'&&<div className="opening">
 <div className="title"><label>☾　R E M　 /　 Preference memory</label><h1>Until the<br/><i>Last Train</i></h1>
 <p>Your companion REM usually waits before giving hints. If you ask for faster help, should she still wait when you make drinks?</p>
 <button className="gold" onClick={play}>Play the story　→</button>
 <div className="links"><button onClick={()=>journal(1)}>See the experiment →</button><b>✦</b><button onClick={()=>read(true)}>Read the paper</button></div>
 </div></div>}
 {mode==='invite'&&<section className="invite"><div className="ticketbox">
 <label>21:42　/　One year together</label><h1>A date after closing</h1>
 <p>REM kept the café open for your anniversary. Recreate your first date before the last train arrives.</p>
 <p>Find a cup and mix a drink. Then ask for faster hints and see what changes when you play again. The story follows your choices. The journal shows a separate AI experiment.</p>
 <input placeholder="Your name (optional)" aria-label="Your name" maxLength={18} value={g.name} onChange={e=>update({name:e.target.value})}/>
 <label>Dialogue style</label><div className="tools">{styles.map((a,i)=><button key={a} aria-pressed={i===g.p} onClick={()=>update({p:i})}>{a}</button>)}</div>
 <button className="gold next" onClick={()=>{fx(73);fx(81,.17);setMode('walk')}}>Open the door　→</button>
 <small>Tap a glowing object to walk over, or move with WASD and press E. The clock follows the story. Take your time.</small></div></section>}
 {mode==='walk'&&<><div className="clock"><b>☾ {time}</b><span>{chapter}</span><div>✦　{objective}</div></div>
 <div className="controls"><button onClick={quiet} aria-label="Café ambience" aria-pressed={audio}>{audio?'♪ On':'♪ Off'}</button><button onClick={()=>journal(0)}>Journal</button><button onClick={()=>open(true)} aria-label="Menu">Ⅱ</button></div>
 <div className="guide">Click to walk　·　WASD to move　·　E to interact</div>
 <div className="pocket"><label>Our evening　/　{g.s+1} of 8</label>
 <div className="tray">{['Photo','Your cup','Mocha','Her cup','Chai'].map((item,i)=><div key={i} className={g.s>=[2,3,4,6,7][i]?'found':''}>
 {i===0?<div className="miniPhoto" style={{backgroundImage:'url('+art.table+')'}}/>:i%2?<Cup odd round={i===3}/>:<Jar i={i===2?0:1}/>}<small>{item}</small></div>)}</div>
 <button className="gold next" onClick={()=>document.querySelector('.spot.quest')?.click()}>Walk to {['REM','the photo','the shelf','the machine','REM','the shelf','the machine','the booth'][g.s]}　→</button>
 <small>Tap the other sparkles to explore the café.</small></div></>}
 {panel&&<div className={'scene '+(finale?'last':'')}>
 {!finale&&<div className={'portrait face'+face} style={{backgroundImage:'url('+art.faces+')'}}/>}
 {scene==='photo'&&line<2&&<Photo/>}{finale&&line===text.length-1&&<div className="flash"/>}
 {prompt?<section className="promise"><label>REM　♡　Your promise</label><p>{current}</p>
 <button className="reply" onClick={()=>choose(true)}>“Always let me try the drinks first.”<small>Keep that promise even if I want faster hints elsewhere.</small></button>
 <button className="reply" onClick={()=>choose(false)}>“Give me the same help with both.”<small>Change cups and drinks together.</small></button><WriteReply accept={choose}/></section>:
 <button className="dialogue" aria-label="Continue dialogue" onClick={advance}><div key={scene+line}>
 <label>{speaker==='You'&&g.name.trim()?g.name.trim():speaker||time}</label><span className={speaker?'':'narration'}>{current.replace(/^[>~]/,'')}</span></div><small>Continue　♡</small></button>}
 </div>}
 {mode==='counter'&&<Counter g={g} hint={hint} fx={fx} finish={finish} leave={()=>setMode('walk')}/>}
 {finished&&<section className="credits"><div><label>23:36　/　The last train</label><h1>One more year.</h1><p>{g.fixed?'REM gave you a clue for the cup and waited for your first try with her chai.':'REM gave you an early clue for both the cup and her chai.'}</p><p>You told REM which rule to save. In 32 scripted conversations, a language model had to infer it. It got all 32 right at first. Only four still worked after the change.</p>
 <button className="gold next" onClick={()=>journal(0)}>Compare both promises　→</button>
 <button className="next" onClick={()=>read(true)}>Read the paper</button><button className="plain" onClick={fresh}>Play again</button>
 <small>Chandan N.　·　PES University · CSE (AIML)<br/>REM　 /　 Until the Last Train</small></div></section>}
 </div>
 {menu&&<div className="shade"><div className="ticketbox"><label>Paused　/　{time}</label><h2>{chapter}</h2><p>{objective}. Tap the gold marker or press E nearby.</p><button className="gold next" onClick={()=>open(false)}>Resume</button><button className="next" onClick={fresh}>Return to title and reset</button></div></div>}
 {notes>=0&&<div className="shade" style={paper?{display:'none'}:{}}><Journal g={g} back={()=>journal(-1)} read={()=>read(true)} initial={notes}/></div>}
 {paper&&<div className="shade"><Paper back={()=>read(false)}/></div>}
 </main>
}
ReactDOM.createRoot(document.getElementById('root')).render(<Game/>)
