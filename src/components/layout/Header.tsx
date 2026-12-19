import '../../styles/public.css'
import { useState } from 'react'
import { Link, useLocation } from 'react-router'

const links = [
  { label: 'About', href: '/#about' },
  { label: 'Work', href: '/#projects' },
  { label: 'Services', href: '/services' },
  { label: 'Journey', href: '/#journey' },
]
export default function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  if (location.pathname.startsWith('/admin')) return null
  return <header className="gx-header">
    <div className="gx-header-inner">
      <Link to="/" className="gx-brand" aria-label="GENIUS. — Home" onClick={() => setOpen(false)}>
        <img src="/images/GENIUS_signature_primary.png" alt="Genius." />
      </Link>
      <nav aria-label="Main navigation" className="gx-nav">
        {links.map(link => <a key={link.label} href={link.href}>{link.label}</a>)}
      </nav>
      <a className="gx-header-contact" href="/#contact">Let's talk <span aria-hidden="true">↗</span></a>
      <button className="gx-menu-button" aria-expanded={open} aria-controls="gx-mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(v => !v)}>{open ? '✕' : '☰'}</button>
    </div>
    {open && <nav id="gx-mobile-nav" aria-label="Mobile navigation" className="gx-mobile-nav">{[...links, { label: 'Contact', href: '/#contact' }].map(link => <a key={link.label} href={link.href} onClick={() => setOpen(false)}>{link.label} <span aria-hidden="true">↗</span></a>)}</nav>}
  </header>
}
