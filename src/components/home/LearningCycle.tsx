import { useState } from 'react'
import Reveal from '../visual/Reveal'
const stages = [
  {title:'Question', description:'Every solution begins with asking the right questions and understanding the problem.'},
  {title:'Research', description:'I investigate ideas, technologies and possible approaches.'},
  {title:'Try', description:'I turn ideas into something practical and test what I have learned.'},
  {title:'Fail', description:'Not every attempt succeeds. Every setback teaches me something.'},
  {title:'Debug', description:'I investigate what went wrong and work towards a solution.'},
  {title:'Ask', description:'I seek guidance, collaborate and consider different perspectives.'},
  {title:'Improve', description:'I refine my approach through feedback and experience.'},
  {title:'Apply', description:'I apply what I have learned and begin the cycle again.'},
]
export default function LearningCycle(){
  const [step,setStep]=useState(0)
  const active= ((step%stages.length)+stages.length)%stages.length
  return <section className="gx-section gx-process" aria-labelledby="gx-process-heading"><div className="gx-shell"><div className="gx-section-head gx-section-head-light"><span className="gx-eyebrow">THE PROCESS / CONTINUOUS LEARNING</span><Reveal><h2 id="gx-process-heading">I learn by <em>doing.</em></h2><p>Question, explore, experiment, adjust—and begin again. Every cycle makes me better.</p></Reveal></div>
    <div className="gx-process-layout"><div className="gx-cycle" aria-label="Eight-stage interactive learning cycle"><div className="gx-cycle-track"/><div className="gx-cycle-centre"><span>THE METHOD</span><strong>Learn.<br/><em>Build.</em><br/>Repeat.</strong><small>∞</small></div>{stages.map((s,i)=>{const angle=(i*Math.PI*2)/8;return <button key={s.title} className={`gx-cycle-node ${active===i?'gx-cycle-active':''}`} style={{left:`${50+39*Math.sin(angle)}%`,top:`${50-39*Math.cos(angle)}%`}} onClick={()=>setStep(i)} aria-pressed={active===i} aria-label={`Stage ${i+1}: ${s.title}`}><small>{String(i+1).padStart(2,'0')}</small><span>{s.title}</span></button>})}</div><Reveal className="gx-process-detail"><span className="gx-eyebrow">THE LEARNING LOOP / {String(active+1).padStart(2,'0')} OF 08</span><div className="gx-progress-track"><span style={{width:`${(active+1)/8*100}%`}}/></div><h3 key={active}>{stages[active].title}<span>.</span></h3><p>{stages[active].description}</p><div className="gx-process-controls"><button onClick={()=>setStep(s=>((s-1)%8+8)%8)} aria-label="Previous learning stage">← Previous</button><button onClick={()=>setStep(s=>(s+1)%8)} aria-label="Next learning stage">Next stage ↗</button></div><span className="gx-process-foot">THERE IS NO FINAL VERSION OF YOU.</span></Reveal></div>
  </div></section>
}
