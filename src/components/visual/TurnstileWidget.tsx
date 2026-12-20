import { useEffect, useRef } from 'react'

interface TurnstileApi {
  render: (element: HTMLElement, options: {
    sitekey: string
    theme?: 'light' | 'dark' | 'auto'
    callback: (token: string) => void
    'expired-callback': () => void
    'error-callback': (code: string) => void
  }) => string
  remove: (widgetId: string) => void
  reset: (widgetId: string) => void
}

declare global {
  interface Window { turnstile?: TurnstileApi }
}

interface Props {
  siteKey: string
  onToken: (token: string) => void
  resetSignal: number
}

export default function TurnstileWidget({ siteKey, onToken, resetSignal }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const callback = useRef(onToken)

  // Synchronize callbacks after rendering rather than mutating refs during render.
  useEffect(() => {
    callback.current = onToken
  }, [onToken])

  useEffect(() => {
    let cancelled = false

    const render = () => {
      if (cancelled || !container.current || widget.current !== null || !window.turnstile) return

      widget.current = window.turnstile.render(container.current, {
        sitekey: siteKey,
        theme: 'light',
        callback: token => callback.current(token),
        'expired-callback': () => callback.current(''),
        'error-callback': (code: string) => {
          console.error('[GENIUS Turnstile] Verification error code:', code)
          callback.current('')
        },
      })
    }

    if (!document.querySelector('script[data-genius-turnstile]')) {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.defer = true
      script.dataset.geniusTurnstile = 'true'
      document.head.appendChild(script)
    }

    render()
    const interval = window.setInterval(render, 250)

    return () => {
      cancelled = true
      window.clearInterval(interval)
      if (widget.current !== null) window.turnstile?.remove(widget.current)
      widget.current = null
    }
  }, [siteKey])

  useEffect(() => {
    if (resetSignal > 0 && widget.current !== null) window.turnstile?.reset(widget.current)
  }, [resetSignal])

  return <div className="gx-turnstile" ref={container} aria-label="Bot verification" />
}
