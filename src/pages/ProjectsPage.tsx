import '../styles/public.css'
import { useState } from 'react'
import { Link } from 'react-router'
import { usePublicProjects } from '../lib/portfolioProjects'
import type { ProjectType } from '../data/projects'
import ProjectCard from '../components/projects/ProjectCard'
import Reveal from '../components/visual/Reveal'
type Category='all'|ProjectType
const filters:{name:string;value:Category}[]=[{name:'All work',value:'all'},{name:'Applications',value:'application'},{name:'Security',value:'security'},{name:'Infrastructure',value:'infrastructure'},{name:'Databases',value:'database'},{name:'Research',value:'research'}]
export default function ProjectsPage(){
 const [filter,setFilter]=useState<Category>('all')
 const {projects,loading,error}=usePublicProjects()
 const visible=projects.filter(p=>filter==='all'||p.type===filter).sort((a,b)=>b.year-a.year)
 return <main className="gx-inner-page gx-projects-page"><section className="gx-shell gx-page-hero"><Link className="gx-back" to="/">← BACK TO HOME</Link><span className="gx-eyebrow">THE WORK / ENGINEERING PORTFOLIO</span><h1>A body of <em>work.</em></h1><p>An evolving collection of applications, system designs, engineering experiments and research. Every project represents a problem explored and something learned along the way.</p><div className="gx-page-hero-meta"><span>{String(projects.length).padStart(2,'0')} / ENGINEERING STORIES</span><span>SCROLL TO DISCOVER ↓</span></div></section><section className="gx-section gx-projects-collection"><div className="gx-shell"><div className="gx-filter-bar" role="group" aria-label="Filter projects by discipline">{filters.map(f=><button key={f.value} type="button" onClick={()=>setFilter(f.value)} aria-pressed={filter===f.value} className={filter===f.value?'gx-filter-active':''}>{f.name}</button>)}</div><div className="gx-list-heading"><h2>{filters.find(f=>f.value===filter)?.name}</h2><span>{String(visible.length).padStart(2,'0')} PROJECTS</span></div>{loading?<p role="status">Loading projects…</p>:error?<p role="alert">{error}</p>:<div className="gx-featured-grid">{visible.map((p,i)=><Reveal key={p.slug}><ProjectCard project={p} index={i}/></Reveal>)}</div>}{!loading&&!error&&!visible.length&&<p>No projects in this category yet.</p>}</div></section></main>
}