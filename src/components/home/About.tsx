import Reveal from '../visual/Reveal'
import { useSiteProfile } from '../../lib/siteContent'
export default function About(){
 const site=useSiteProfile()
 return <section id="about" className="gx-section gx-about"><div className="gx-shell"><div className="gx-section-head"><span className="gx-eyebrow">02 / ABOUT ME</span><Reveal><h2>More than the <em>code.</em></h2><p>{site.aboutIntro}</p></Reveal></div><div className="gx-chapters">{site.aboutChapters.map((c,i)=><Reveal key={i} delay={i*80}><article className="gx-chapter"><span className="gx-chapter-n">{String(i+1).padStart(2,'0')} / THE BLUEPRINT</span><div className="gx-chapter-body"><h3>{c.title}<span>↗</span></h3><em>{c.subtitle}</em><p>{c.text}</p></div></article></Reveal>)}</div><Reveal><blockquote className="gx-quote"><span>AN ONGOING PROCESS</span>“The process that <em>grows me.</em>”</blockquote></Reveal></div></section>
}
