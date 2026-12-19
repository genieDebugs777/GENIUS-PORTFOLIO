import type { ReactNode, SVGProps } from 'react'

type IconName = 'arrow' | 'arrowUpRight' | 'eye' | 'eyeOff' | 'lock' | 'grid' | 'layers' | 'book' | 'route' | 'inbox' | 'globe' | 'logout' | 'menu' | 'x' | 'check' | 'spark' | 'shield' | 'chevron' | 'refresh' | 'mail' | 'user'

type Props = SVGProps<SVGSVGElement> & { name: IconName; size?: number }

export default function AdminIcon({ name, size = 20, ...props }: Props) {
    const paths: Record<IconName, ReactNode> = {
        arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
        arrowUpRight: <><path d="M7 17 17 7"/><path d="M8 7h9v9"/></>,
        eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
        eyeOff: <><path d="m3 3 18 18"/><path d="M10.6 5.1A12 12 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.3 4.2"/><path d="M6.3 6.3C3.5 8.3 2 12 2 12s3.6 7 10 7c1.3 0 2.5-.3 3.5-.8"/></>,
        lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>,
        grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
        layers: <><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></>,
        book: <><path d="M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2Z"/><path d="M4 17h16"/><path d="M8 7h8"/></>,
        route: <><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h4a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h7"/></>,
        inbox: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 13h5l2 3h4l2-3h5"/></>,
        globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></>,
        logout: <><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5"/><path d="M14 8l4 4-4 4M8 12h10"/></>,
        menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
        x: <><path d="m5 5 14 14M19 5 5 19"/></>,
        check: <><path d="m4 12 5 5L20 6"/></>,
        spark: <><path d="m12 3 1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8L12 3Z"/><path d="m19 17 .5 1.5L21 19l-1.5.5L19 21l-.5-1.5L17 19l1.5-.5L19 17Z"/></>,
        shield: <><path d="M12 2 20 6v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-4Z"/><path d="m9 12 2 2 4-4"/></>,
        chevron: <><path d="m9 18 6-6-6-6"/></>,
        refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a8 8 0 0 1 14-2l1 1M4 16l1 1a8 8 0 0 0 14-2"/></>,
        mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
        user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    }
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>
}
