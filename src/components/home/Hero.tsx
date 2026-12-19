import OrbitalMark from '../visual/OrbitalMark'
import { useSiteProfile } from '../../lib/siteContent'
export default function Hero() {
  const site = useSiteProfile()
  return <>
    <section className="gx-hero" id="home">
      <div className="gx-shell gx-hero-grid">
        <div className="gx-hero-copy">
          <p className="gx-eyebrow gx-hero-eyebrow"><span className="gx-status-dot"/> {site.name.toUpperCase()} <span className="gx-muted-slash">/</span> {site.title.toUpperCase()}</p>
          <h1 className="gx-hero-title"><span className="gx-headline-one" style={{whiteSpace:'pre-line'}}>{site.heroLine1}</span><em className="gx-headline-two" style={{whiteSpace:'pre-line'}}>{site.heroLine2}</em></h1>
          <p className="gx-hero-intro">{site.heroIntro}</p>
          <div className="gx-actions"><a className="gx-button gx-button-dark" href="#projects">Explore my work <span aria-hidden="true">↗</span></a><a className="gx-button gx-button-line" href="#contact">Let's connect <span aria-hidden="true">↗</span></a></div>
          {site.cvUrl && <a className="gx-cv-link" href={site.cvUrl} download={site.cvUrl.startsWith('/')}><span aria-hidden="true">↓</span> Download my CV</a>}
        </div>
        <div className="gx-hero-art" aria-label="Architectural photography and the GENIUS orbital monogram">
          <div className="gx-arch-frame"><div className="gx-arch-photo" role="img" aria-label="Warm modern architecture with sunlight and shadow"/></div>
          <div className="gx-hero-orbital-card"><span className="gx-orbital-label">IDEAS IN MOTION <span>↗</span></span><OrbitalMark/><span className="gx-orbital-foot">CURIOSITY · ENGINEERING · GROWTH</span></div>
          <span className="gx-art-caption">BETWEEN THE TANGIBLE AND THE POSSIBLE.</span>
        </div>
      </div>
      <div className="gx-shell gx-hero-footer"><span>INDEPENDENT THINKING. COLLECTIVE IMPACT.</span><a href="#about">SCROLL TO EXPLORE <span aria-hidden="true">↓</span></a><span>PORTFOLIO / 2026</span></div>
    </section>
    <section className="gx-interlude" aria-label="Introduction to my story"><div className="gx-shell gx-interlude-inner"><div className="gx-interlude-meta">CHAPTER 01 <span>—</span> THE FOUNDATION</div><div><p>Every system begins <em>somewhere.</em></p><span>Before the technologies, there was a story.</span></div><a href="#about" aria-label="Read about me">↘</a></div></section>
  </>
}
