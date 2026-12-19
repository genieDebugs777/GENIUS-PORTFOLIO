import { useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabase'
import { useSiteProfile } from '../../lib/siteContent'
import Reveal from '../visual/Reveal'
import TurnstileWidget from '../visual/TurnstileWidget'

const kinds = [
  { value: 'career', label: 'Career opportunity' },
  { value: 'collaboration', label: 'Collaboration' },
  { value: 'services', label: 'Project / service enquiry' },
  { value: 'general', label: 'General enquiry' },
]
const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || ''
const localTestMode = import.meta.env.DEV && import.meta.env.VITE_ENQUIRY_LOCAL_TEST === 'true'

type Reply = { received?: boolean; email_sent?: boolean; notification_email_accepted?: boolean; confirmation_email_accepted?: boolean; message?: string; error?: string }

export default function Contact() {
  const contactInfo = useSiteProfile()
  const headingBreak = contactInfo.contactHeading.lastIndexOf(' ')
  const [kind, setKind] = useState('career')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [token, setToken] = useState('')
  const [resetSignal, setResetSignal] = useState(0)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [successful, setSuccessful] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setFeedback('')
    setSuccessful(false)
    const sender_name = name.trim()
    const sender_email = email.trim()
    const text = message.trim()
    if (sender_name.length < 1 || sender_name.length > 100 || sender_email.length < 3 || sender_email.length > 254 || text.length < 10 || text.length > 3000) {
      setFeedback('Please enter your name, a valid email address, and a message of at least 10 characters.')
      return
    }
    if (!localTestMode && !token) {
      setFeedback('Please complete the security verification before sending.')
      return
    }
    setPending(true)
    try {
      const { data, error } = await supabase.functions.invoke<Reply>('submit-enquiry', {
        body: {
          category: kind, sender_name, sender_email, message: text,
          website, turnstile_token: token,
        },
      })
      if (error || !data?.received) {
        const body = data
        // The function returns safe, public-facing messages for expected failures.
        setFeedback(body?.error || body?.message || 'We could not receive your enquiry. Please try again, or email me directly.')
        return
      }
      setSuccessful(true)
      const confirmationAccepted = data.confirmation_email_accepted === true
      const ownerAccepted = data.notification_email_accepted === true || data.email_sent === true
      setFeedback(confirmationAccepted && ownerAccepted
        ? 'Your enquiry was received and saved. We have requested a confirmation email to your address, and notified Genius by email. Please check your inbox and spam folder.'
        : confirmationAccepted
          ? 'Your enquiry was saved and a confirmation email was requested for your inbox. Genius can also review your message in the private workspace.'
          : ownerAccepted
            ? 'Your enquiry was saved and Genius was notified by email. A confirmation email could not be confirmed, but your message is safely recorded.'
            : 'Your enquiry was received and saved securely. Email delivery is not yet confirmed, but your message is recorded.')
      setName('')
      setEmail('')
      setMessage('')
      setWebsite('')
    } catch {
      setFeedback('We could not connect to the enquiry service. Please try again, or email me directly.')
    } finally {
      setPending(false)
      setToken('')
      setResetSignal(value => value + 1)
    }
  }

  const ready = localTestMode || (Boolean(siteKey) && Boolean(token))

  return <section className="gx-contact" id="contact">
    <div className="gx-shell">
      <div className="gx-contact-heading">
        <span className="gx-eyebrow">05 / LET'S CONNECT</span>
        <Reveal><h2>{headingBreak > 0 ? <>{contactInfo.contactHeading.slice(0, headingBreak)} <em>{contactInfo.contactHeading.slice(headingBreak + 1)}</em></> : contactInfo.contactHeading}</h2>
          <p>{contactInfo.contactIntro}</p></Reveal>
      </div>
      <div className="gx-contact-grid">
        <Reveal><aside className="gx-contact-aside">
          <span className="gx-eyebrow">THE NEXT CONVERSATION</span>
          <p className="gx-contact-statement">Have an idea?<br/><em>Let's explore it.</em></p>
          <p>{contactInfo.availability}</p>
          <div className="gx-contact-links">
            <a href={`mailto:${contactInfo.email}`}>Email <span>↗</span></a>
            {contactInfo.githubUrl && <a href={contactInfo.githubUrl} target="_blank" rel="noopener noreferrer">GitHub <span>↗</span></a>}
            {contactInfo.linkedinUrl && <a href={contactInfo.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn <span>↗</span></a>}
          </div>
          <small>BASED IN {contactInfo.location.toUpperCase()}</small>
        </aside></Reveal>
        <Reveal delay={120}><div className="gx-contact-form-panel">
          <span className="gx-eyebrow">START SOMETHING MEANINGFUL</span>
          <h3>What's on your mind?</h3>
          <p className="gx-form-note">Send your enquiry directly. Your message will be stored privately so I can respond to you.</p>
          <form onSubmit={submit} className="gx-contact-form">
            <label>I'm reaching out about
              <select value={kind} disabled={pending} onChange={e => { setKind(e.target.value); setFeedback('') }}>
                {kinds.map(k => <option key={k.value} value={k.value}>{k.label}</option>)}
              </select>
            </label>
            <div className="gx-form-cols">
              <label>Your name<input value={name} maxLength={100} disabled={pending} required autoComplete="name" placeholder="Your name" onChange={e => setName(e.target.value)} /></label>
              <label>Email address<input type="email" value={email} maxLength={254} disabled={pending} required autoComplete="email" placeholder="you@example.com" onChange={e => setEmail(e.target.value)} /></label>
            </div>
            <label>Your message<textarea rows={5} minLength={10} maxLength={3000} value={message} disabled={pending} required placeholder="Tell me about your opportunity, idea or project..." onChange={e => setMessage(e.target.value)} /></label>
            <div className="gx-form-honeypot" aria-hidden="true"><label>Website<input autoComplete="off" value={website} tabIndex={-1} onChange={e => setWebsite(e.target.value)} /></label></div>
            {siteKey && !localTestMode && <TurnstileWidget siteKey={siteKey} onToken={setToken} resetSignal={resetSignal} />}
            {!siteKey && !localTestMode && <p className="gx-form-setup" role="status">Secure enquiry submissions are being configured. Please use the Email link meanwhile.</p>}
            <button className="gx-button gx-button-dark" type="submit" disabled={pending || !ready}>{pending ? 'Sending securely…' : 'Send enquiry'} <span aria-hidden="true">↗</span></button>
            <p className={successful ? 'gx-contact-feedback gx-feedback-success' : 'gx-contact-feedback gx-feedback-error'} role="status" aria-live="polite">{feedback}</p>
          </form>
        </div></Reveal>
      </div>
      <footer className="gx-public-footer"><span>© {new Date().getFullYear()} GENIUS.</span><span>MORE THAN A NAME. A PURPOSE TO FULFIL.</span><a href="#home">BACK TO TOP ↑</a></footer>
    </div>
  </section>
}
