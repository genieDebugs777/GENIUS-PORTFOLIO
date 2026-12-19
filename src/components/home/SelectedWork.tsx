import { Link } from 'react-router'
import { usePublicProjects } from '../../lib/portfolioProjects'
import ProjectCard from '../projects/ProjectCard'
import Reveal from '../visual/Reveal'
export default function SelectedWork(){
  const {projects,loading,error}=usePublicProjects()
  const featured=projects.filter(p=>p.featured).sort((a,b)=>(a.featuredOrder??999)-(b.featuredOrder??999))
  return <section className="gx-section gx-work" id="projects"><div className="gx-shell"><div className="gx-section-head"><span className="gx-eyebrow">03 / SELECTED WORK</span><Reveal><h2>Built with <em>purpose.</em></h2><p>A selection of projects where I've explored ideas, solved technical problems and developed practical engineering experience.</p></Reveal></div>
    {loading?<p role="status">Loading selected work…</p>:error?<p role="alert">{error}</p>:<div className="gx-featured-grid">{featured.map((p,i)=><Reveal key={p.slug} delay={(i%2)*80}><ProjectCard project={p} index={i}/></Reveal>)}</div>}
    <div className="gx-section-outro"><span>{featured.length.toString().padStart(2,'0')} FEATURED STORIES. MORE TO EXPLORE.</span><Link className="gx-button gx-button-dark" to="/projects">View all projects <span>↗</span></Link></div></div></section>
}