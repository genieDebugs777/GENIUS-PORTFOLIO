export default function OrbitalMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`gx-orbit ${compact ? 'gx-orbit-small' : ''}`} role="img" aria-label="Dimensional G monogram encircled by orbital paths">
      <div className="gx-orbit-halo" />
      <div className="gx-orbit-ring gx-ring-one" />
      <div className="gx-orbit-ring gx-ring-two" />
      <div className="gx-orbit-ring gx-ring-three" />
      <div className="gx-orbit-core"><span>G<span className="gx-orbit-dot">.</span></span></div>
      <i className="gx-orbit-satellite" aria-hidden="true" />
    </div>
  )
}
