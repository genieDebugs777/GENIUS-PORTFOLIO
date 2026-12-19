import { usePublicJourney } from '../../lib/portfolioJourney'
import Reveal from '../visual/Reveal'

export default function Journey() {
  const { milestones, loading, error } = usePublicJourney()
  return <section className="gx-section gx-journey" id="journey">
    <div className="gx-shell">
      <div className="gx-section-head"><span className="gx-eyebrow">04 / MY JOURNEY</span>
        <Reveal><h2>The process that <em>grows me.</em></h2><p>A journey shaped by curiosity, strengthened through experience and guided by the desire to keep building.</p></Reveal>
      </div>
      {loading && <p role="status">Loading the journey…</p>}
      {error && <p role="status">{error}</p>}
      {!loading && !error && milestones.length === 0 && <p>New chapters are being prepared.</p>}
      <div className="gx-timeline">
        {milestones.map((m, i) => <Reveal key={m.id}>
          <article className={`gx-milestone ${i % 2 ? 'gx-milestone-flip' : ''}`}>
            <div className="gx-milestone-visual">
              {m.image_url && <img src={m.image_url} alt={m.image_alt || `Editorial visual for ${m.title}`} loading="lazy" onError={event => { event.currentTarget.style.display = 'none' }} />}
              <span className="gx-photo-watermark">{m.year_label}</span>
            </div>
            <div className="gx-milestone-copy">
              <span className="gx-eyebrow">CHAPTER {String(m.chapter_number).padStart(2, '0')} / {m.year_label}</span>
              <h3>{m.title}</h3><em>{m.subtitle}</em><p>{m.narrative}</p>
              <div className="gx-milestone-tags">{m.highlights.map((highlight, index) => <span key={`${index}-${highlight}`}>{highlight}</span>)}</div>
              {m.year_label.toUpperCase() === 'BEYOND' && <span className="gx-future-label">● STILL UNFOLDING</span>}
            </div>
          </article>
        </Reveal>)}
      </div>
      <Reveal><p className="gx-journey-end">Still learning. Still building. <em>Still becoming.</em></p></Reveal>
    </div>
  </section>
}
