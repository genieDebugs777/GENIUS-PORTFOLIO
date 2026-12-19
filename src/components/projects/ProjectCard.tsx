import { Link } from 'react-router'
import { caseStudies } from '../../data/caseStudies'
import type { Project } from '../../data/projects'
export default function ProjectCard({project,index=0}:{project:Project;index?:number}){
 const url=project.image??`/images/projects/${project.slug}-hero.webp`
 const hasStudy=Boolean(caseStudies[project.slug])
 return <article className={`gx-project-card gx-project-${index%4}`}>
  {hasStudy?<Link className="gx-project-image-link" to={`/projects/${project.slug}`} aria-label={`Explore ${project.title}`}><div className="gx-project-cover"><span className="gx-project-cover-fallback">{project.title}</span><img src={url} alt={`Editorial visual representing ${project.title}`} loading="lazy" onError={e=>{e.currentTarget.style.display='none'}}/><span className="gx-image-arrow" aria-hidden="true">↗</span></div></Link>:<div className="gx-project-cover"><span className="gx-project-cover-fallback">{project.title}</span><img src={url} alt={`Editorial visual representing ${project.title}`} loading="lazy" onError={e=>{e.currentTarget.style.display='none'}}/></div>}
  <div className="gx-project-topline"><span>{String(index+1).padStart(2,'0')} / {project.category}</span><span>{project.year}</span></div>
  <h3>{hasStudy?<Link to={`/projects/${project.slug}`}>{project.title}</Link>:project.title}</h3><p>{project.description}</p>
  <div className="gx-tech-list">{project.technologies.slice(0,4).map(t=><span key={t}>{t}</span>)}{project.technologies.length>4&&<span>+{project.technologies.length-4}</span>}</div>
  {hasStudy&&<Link className="gx-text-link" to={`/projects/${project.slug}`}>Explore case study <span aria-hidden="true">↗</span></Link>}
  {project.githubUrl&&<a className="gx-text-link" href={project.githubUrl} target="_blank" rel="noopener noreferrer">Source code ↗</a>}
  {project.liveUrl&&<a className="gx-text-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}
 </article>
}