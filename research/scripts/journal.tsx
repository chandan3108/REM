function Journal({g,back,read,initial}){
 const [view,tab]=useState(initial),[test,flip]=useState(false),paper=useRef(null)
 const speech=useRef({speaking:false,level:0}),cues=useRef(null)
 const see=i=>{tab(i);paper.current.scrollTop=0;cues.current={name:'nod',until:performance.now()+1500}}
 function action(text,fn){return <button className="gold next" onClick={fn}>{text}　→</button>}
 const paperButton=action('Read the paper',read)
 const fixed=g.fixed===null?true:g.fixed,alt=test?!fixed:fixed
 return <section className="journal">
 <div className="margin">
 <div className="live"><RemStage presence={{mood:'playful',energy:.7}} thinking={false} listening={false} speech={speech} cues={cues}/></div>
 <label>REM　/　Original 2D rig</label>
 <h2>{['Your evening','Saving a rule','Finding a rule','The evidence'][view]}</h2>
 <p>{['“Did I remember when you wanted help?”','“Could I get both answers right for the wrong reason?”','“If you rearrange my notes, should my promise change?”','“My notes can move. The time you wrote them stays the same.”'][view]}</p>
 <small>Chandan N. · PES University · CSE (AIML)</small>
 </div>
 <article ref={paper}>
 <nav>{['Evening','Storage','Retrieval','Results'].map((n,i)=><button key={n} aria-pressed={i===view} onClick={()=>see(i)}>{n}</button>)}<button onClick={read}>Paper</button><button onClick={back} aria-label="Close journal">×</button></nav>
 <div className="entry" key={view}>
 {view===0&&<>
 <label>{g.s===8?'After the last train':g.fixed===null?'A preview of the experiment':'Your promise'}</label>
 <h1>Which hints should change?</h1>
 <p>Imagine a companion who waits for your first attempt at both tasks. Later you ask for faster help. {g.fixed===null?'Should making drinks have its own rule?':'You asked REM to '+(fixed?'keep waiting when you make drinks.':'change the hints for both tasks together.')}</p>
 {g.history.length>0&&<details><summary>Your evening in {g.history.length} moments</summary>{g.history.map(([t,x],i)=><div className="metric" key={i}><b>{t}</b><span>{x}</span></div>)}</details>}
 <div className="tools"><button aria-pressed={!test} onClick={()=>flip(false)}>{g.fixed===null?'Keep an exception':'Your choice'}</button><button aria-pressed={test} onClick={()=>flip(true)}>{fixed?'Link both games':'Keep an exception'}</button></div>
 <table><thead><tr><th>Expected help</th><th>Before</th><th>After</th></tr></thead><tbody><tr><th>Cup Hunt</th><td>Wait</td><td>Hint first</td></tr><tr><th>Secret Order</th><td>Wait</td><td className="mark">{alt?'Wait':'Hint first'}</td></tr></tbody></table>
 <p>{alt?'The drink rule stays fixed.':'With no exception, both tasks inherit the change.'} You can tell these promises apart only after the edit.</p>
 <Chess fixed={alt}/>
 <small>The café runs a rule you explicitly confirm. The experiment tested a separate language model on authored conversations. Your play is private and never counted.</small>
 {action('Inspect the model’s mistakes',()=>see(1))}{paperButton}</>}
 {view===1&&<><h1>32 right at first. Only 4 after one change.</h1><p>In the café you choose the rule. Here, the language model Qwen had to infer the rule from scripted conversations. We saved its answers, changed the usual hint timing in code and checked both activities again.</p>
 <table className="numbers"><thead><tr><th>Prompt</th><th>Before edit</th><th>After edit</th><th>Pairs</th></tr></thead><tbody>{['pilot','control'].map((m,i)=><tr key={m}><th>{i?'Revised':'Original'}</th><td>{scores[m].initial} / 32</td><td className={i?'ok':'bad'}>{scores[m].after} / 32</td><td>{scores[m].pairs} / 16</td></tr>)}</tbody></table>
 <p><b>Why count pairs?</b> For example, two players start by asking REM to wait. One wants drinks to follow future changes. The other wants REM to keep waiting. A pair passes only if both activities work for both people before and after the change.</p>
 <p className="small">The original prompt copied the usual setting into both activities in 28 cases. That locked them to the old timing. The revised prompt added an example and asked for explicit exceptions. It still missed 11 pairs.</p>
 <details><summary>What can these numbers tell us?</summary><p>Each timing column counts conversations where both activities worked. These are archived outputs from one model. The 16 pairs use scripted wording across eight settings. They measure a specific failure, not success with real users.</p></details>
 <Evidence/><Repairs/>{action("Compare the two café rules",()=>see(0))}{action('Next · Can REM find the latest rule?',()=>see(2))}</>}
 {view===2&&<Recall finish={()=>see(3)}/>}
 {view===3&&<><h1>Moving a note shouldn’t change a promise.</h1>
 <p>All three models found the latest instruction when the notes were in time order. We tested 270 tasks × 720 orders of six notes. The first model chose the wrong note 36,720 times and tied 23,760 times.</p>
 <small>Correct choices out of 194,400 layouts</small>
 {Object.values(models).map((m,i)=><div className="bar" key={i}><div className="metric"><span>{['Uses row + time','Trained with shuffles','Ignores row position'][i]}</span><b>{m.correct.toLocaleString('en-US')}</b></div><div style={{width:(100*m.correct/m.combinations)+'%'}}/></div>)}
 <p className="small">Ten additional training seeds gave the same counts. These layouts reuse the same tasks, including training examples. When timestamps were swapped, the first reader tied on all 270 tasks. The other two always chose the newer note.</p>
 <p><b>Two things can go wrong.</b> REM can save the wrong rule or retrieve an outdated one. We tested these separately using controlled examples.</p>
 {paperButton}<button className="text" onClick={()=>see(0)}>Your evening</button></>}
</div></article></section>}
