const names=['Endgames','Puzzles','Openings'];
const words={instant:'Show now',wait:'Wait',none:'Unset'};
const keys=[...new Set(Object.keys(rows).sort().map(k=>k.slice(0,-2)))];
const same=[0,1,2,3,4,5],mix=[3,1,2,4,5,0],topics=[0,1,2,0,2,1];
function decide(c,method,changed){
 const [g,s,d,o]=c[method].map(x=>x==='none'?null:x);
 const base=changed?(c.gold[0]==='wait'?'instant':'wait'):g;
 return [(changed?null:o)||d||base,s||base]
}
function retrieve(w,order,labels,swap){
 const logits=order.map((i,k)=>w[0]*Number(labels[topics[i]]===labels[0])+w[1]*(swap&&topics[i]===0?3-i:i)+w[2]*k);
 const e=logits.map(a=>Math.exp(a-Math.max(...logits))),p=e.map(a=>a/e.reduce((x,y)=>x+y));
 const winners=order.filter((i,k)=>Math.abs(p[k]-Math.max(...p))<1e-12);
 return {id:winners.length===1?winners[0]:-1,p}
}
function Cup({odd,round}){
 return <svg className="cup" viewBox="0 0 108 88" aria-hidden="true">
 <ellipse cx="52" cy="78" rx="43" ry="7" fill="#38263b" opacity=".14"/>
 <path d="M13 68Q52 80 92 68Q88 82 52 82Q18 81 13 68" fill="#d69a60"/>
 <path d="M73 30C106 16 105 59 72 56" stroke="#226961" strokeWidth="8" fill="none"/>
 <path d="M15 23Q13 77 47 73Q83 77 81 23" fill="#247267"/>
 <path d="M21 30Q21 58 34 65" stroke="#84c1a6" strokeWidth="3" strokeLinecap="round" opacity=".58" fill="none"/>
 <ellipse cx="48" cy="23" rx="33" ry="8" fill="#f4c581"/><ellipse cx="48" cy="24" rx="29" ry="5" fill="#653321"/>
 <path d="M42 26q-8-5 1-5l5 2 5-2q9 0 1 5l-6 2Z" fill="#ffda9d"/>
 <g transform={odd&&!round?'translate(100,0) scale(-1,1)':''}><path d="M54 37a12 12 0 1 0 5 19A13 13 0 0 1 54 37" fill="#ffdb92"/></g>
 <g fill="#ffecbd"><path d="M64 38l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z"/>{!(round&&odd)&&<path d="M31 44l1.4 3.5L36 49l-3.6 1.5L31 54l-1.4-3.5L26 49l3.6-1.5Z"/>}</g></svg>
}
function Evidence(){
 const [key,pair]=useState('6-wait'),[method,prompt]=useState('pilot');
 const examples=[rows[key+'-0'],rows[key+'-1']];
 const print=(r)=>r.map(a=>words[a]).join(' / ');
 return <details className="proof"><summary>Explore the 16 recorded pairs</summary>
 <p>Pick any pair. The two players asked for the same initial timing. Only B wanted it fixed.</p>
 <div className="line"><select aria-label="Case" value={key} onChange={e=>pair(e.target.value)}>{keys.map(k=><option key={k} value={k}>{rows[k+'-0'].destination} · {words[rows[k+'-0'].gold[0]]}</option>)}</select>
 <select aria-label="Prompt" value={method} onChange={e=>prompt(e.target.value)}><option value="pilot">Original</option><option value="control">Revised</option></select></div>
 <p>{examples[0].memory.split(' Rem:')[0]}<br/>REM: And {examples[0].destination}?</p>
 {examples.map((c,i)=><section key={c.id}><b>{i?'B · Fixed':'A · Follow'}</b><p>“{c.memory.split('User: ').at(-1)}”</p>
 <small>Saved default · {words[c[method][0]]} · {c.source} · {words[c[method][1]]} · {c.destination} · {words[c[method][2]]}</small>
 <table><thead><tr><th>Hint timing</th><th>Expected</th><th>Observed</th></tr></thead><tbody>{[false,true].map(t=><tr key={String(t)}><th>{t?'After':'Before'}</th><td>{print(decide(c,'gold',t))}</td><td>{print(decide(c,method,t))}{print(decide(c,'gold',t))===print(decide(c,method,t))?' ✓':' ×'}</td></tr>)}</tbody></table></section>)}
 <small>Unset means the activity follows the default. Each timing cell shows {examples[0].destination} first, then the return to {examples[0].source}. The records came from qwen/qwen3.8-27b. The controller applies the edit locally.</small></details>
}
function Recall({finish}){
 const [shuffled,shuffle]=useState(false),[alias,rename]=useState(false),[swap,reverse]=useState(false);
 const [layout,move]=useState(same),[src,drag]=useState(null)
 function shift(from,to){if(from===null)return;const l=order.slice();l.splice(to,0,l.splice(from,1)[0]);move(l);shuffle(false);drag(null)}
 const labels=alias?names:['Secret Order','Cup Hunt','Trivia'],order=shuffled?mix:layout,goal=swap?0:3;
 const toggle=(label,state,fn)=><button aria-pressed={state} onClick={()=>fn(!state)}>{label}</button>;
 return <><h1>Can you fool my memory?</h1><p>This time the notes are correct. The latest {labels[0]} instruction should win. Try “Shuffle rows” to move the notes without changing their dates. Then try “Swap times” to change which rule is newest.</p>
 <div className="notegrid">{order.filter(i=>topics[i]===0).map(i=><div key={i} className={goal===i?'newer':''}><b>{order.indexOf(i)+1} / 6</b><span>{i===0?'Follow my default':'Always wait'}</span><small>{i===goal?'Newer':'Older'}</small></div>)}</div>
 <div className="tools">{toggle('Shuffle rows',shuffled,x=>{move(same);shuffle(x)})}{toggle('Rename',alias,rename)}{toggle('Swap times',swap,reverse)}</div>
 <div className="stack">{order.map((i,j)=><button key={i} draggable aria-pressed={src===j} className={topics[i]===0?'relevant':''} onDragStart={e=>{drag(j);e.dataTransfer.setData('text/plain',String(j))}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();shift(src,j)}} onDragEnd={()=>drag(null)} onClick={()=>src===null?drag(j):shift(src,j)}>t{1+(swap&&topics[i]===0?3-i:i)}<br/>{labels[topics[i]]}</button>)}</div>
 <small>Drag a note or select two positions to move it. The timestamps travel with the notes.</small>
 <small>Local model predictions for {labels[0]} · 2 relevant notes out of 6</small>
 {Object.entries(models).map(([name,m],i)=>{const r=retrieve(m.weights,order,labels,swap);return <div key={name} className="metric"><span>{['Uses row + time','Trained with shuffles','Ignores row position'][i]}</span><b className={r.id===goal?'ok':'bad'}>{r.id===-1?'Tie':r.id===0?'Follow default':'Always wait'} {r.id===goal?'✓':'×'}</b></div>})}
 <p className="small">{layout!==same?'Read the check marks above. The note with the latest time should win, wherever you move it.':swap?'Now the “follow” instruction is newer. A good reader should switch to following the default.':shuffled?'The first reader chose the older note because it sits lower in the pile. The other two still know which came later.':alias?'Secret Order is now called Endgames, as in the paper. Both the notes and the question were renamed. The correct rule stays the same.':'All three agree. A new name should keep the same answer. Swapping the times should change it.'}</p>
 <details><summary>See all six notes and attention scores</summary><p>Rows run from top to bottom. t6 is the latest event. Each percentage shows how much attention a reader gave to that row.</p><table><thead><tr><th>Activity</th><th>Time</th><th>Row + time</th><th>Shuffles</th><th>No row</th></tr></thead><tbody>{order.map((i,k)=><tr key={i}><td>{labels[topics[i]]}</td><td>t{1+(swap&&topics[i]===0?3-i:i)}</td>{Object.values(models).map((m,j)=><td key={j}>{(retrieve(m.weights,order,labels,swap).p[k]*100).toFixed(1)}%</td>)}</tr>)}</tbody></table></details>
 <button className="primary" onClick={finish}>What happened across all layouts? <span>→</span></button></>
}
