function Paper({back}){
 const [page,turn]=useState(0),[zoom,resize]=useState(1),box=useRef(null)
 function flip(n){turn(n);box.current.scrollTo(0,0)}
 return <section className="reader">
 <div className="bookbar"><button onClick={back}>← Back</button><button aria-label="Previous page" disabled={!page} onClick={()=>flip(page-1)}>‹</button>
 <b>{page+1} / {paperPages.length}</b><button aria-label="Next page" disabled={page===paperPages.length-1} onClick={()=>flip(page+1)}>›</button>
 <select aria-label="Page zoom" value={zoom} onChange={e=>resize(+e.target.value)}>{[1,1.25,1.5,2,3].map(n=><option key={n} value={n}>{n===1?'Fit width':n*100+'%'}</option>)}</select>
 <a href={paperPDF} download="REM-Preference-Memory.pdf">PDF ↓</a></div>
 <div className="pages" ref={box} tabIndex={0}><img style={{width:100*zoom+'%'}} src={paperPages[page]} alt={'REM research report, page '+(page+1)+'. Download the searchable PDF for selectable text.'}/></div>
 </section>
}
function Repairs(){
 const [source,fixS]=useState(false),[dest,fixD]=useState(false)
 function passed(c){
 const changes=[...c.control]
 if(source)changes[1]=c.gold[1]
 if(dest)changes[2]=c.gold[2]
 return [false,true].every(t=>decide(c,'gold',t).join()===decide({gold:c.gold,edited:changes},'edited',t).join())
 }
 const hits=keys.filter(k=>passed(rows[k+'-0'])&&passed(rows[k+'-1'])).length
 return <details><summary>Which saved field caused the failure?</summary><p>Replace one of the revised model’s fields with the answer key across all 32 histories. This diagnoses the errors using known answers. A deployed model would have to infer them.</p>
 <div className="tools"><button aria-pressed={source} onClick={()=>fixS(!source)}>Fix source</button><button aria-pressed={dest} onClick={()=>fixD(!dest)}>Fix destination</button></div>
 <b>{hits} / 16 pairs pass</b><p>The source is the first game, like Cup Hunt. An extra rule there prevents the new default from taking effect when the player returns.</p></details>
}
function Chess({fixed}){
 const r=rows['6-wait-'+Number(fixed)]
 const timing=x=>decide(r,x,true).map(v=>v==='wait'?'Wait':'Hint first')
 return <details><summary>See this rule in a recorded chess example</summary>
 <p>Imagine Cup Hunt is ordinary chess and Secret Order is endgame practice. The player first asks REM to wait in both. Then they say, “{r.memory.split('User: ').at(-1)}”</p>
 <p>We switched the default to immediate help. Here’s the timing produced by each stored record after that edit.</p>
 <table><thead><tr><th>Record</th><th>Chess</th><th>Endgames</th></tr></thead><tbody>{['gold','pilot','control'].map((k,i)=><tr key={k}><th>{['This rule','Original','Revised'][i]}</th><td>{timing(k)[1]}</td><td>{timing(k)[0]}</td></tr>)}</tbody></table>
 <p>The original model stored “wait” in both places. {fixed?'That was correct for endgames, but it also blocked the change in chess.':'That blocked the change in both activities.'} The revision got this pair right.</p>
 </details>
}
function WriteReply({accept}){
 const [value,edit]=useState(''),[reply,set]=useState(null)
 function parse(e){
 e.preventDefault()
 const x=value.toLowerCase()
 const wait=/\b(wait|try first|guess first|let me|exception|no spoilers|hold off)\b/.test(x)
 const link=/\b(usual|default|same as|together|follow|link|both|general)\b/.test(x)
 set(wait===link||/\b(unless|never|don't|don’t|not|except|tonight|only today)\b/.test(x)?'unknown':wait?'wait':'follow')
 }
 return <details><summary>Write your own reply</summary>
 <form onSubmit={parse}><small>Local keyword matching. Confirm the rule before REM saves it.</small>
 <input aria-label="Message to REM" placeholder="Try “Let me guess first”" required maxLength={140} value={value} onChange={e=>{edit(e.target.value);set(null)}}/>
 <button type="submit">Ask REM to repeat it</button></form>
 {reply==='unknown'?<p>I’m unsure, so I haven’t changed anything. Pick either answer above, or try “always wait” or “follow my usual hints.”</p>:reply&&<><p>♡　{reply==='wait'?'I’ll always let you try first in Secret Order.':'I’ll change both games together.'} Did I get that right?</p><button onClick={()=>accept(reply==='wait')}>Yes, remember that</button></>}
 </details>
}
