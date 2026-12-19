import { useEffect, useRef, useState, type ReactNode } from 'react'

export default function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const element = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const node = element.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) { setVisible(true); observer.disconnect() }
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return <div ref={element} className={`gx-reveal ${visible ? 'gx-visible' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}
