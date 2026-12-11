import { useEffect, type FormEvent } from "react"
import { SAFE_EXTERNAL_REL, sanitizeEmail, sanitizeHref } from "../../lib/security"
import type { PortfolioLink } from "../../types/portfolio"

type ContactModalProps = {
  email: string
  links: PortfolioLink[]
  onClose: () => void
  onCopy: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export default function ContactModal({ email, links, onClose, onCopy, onSubmit }: ContactModalProps) {
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div className="bkm-contact" role="dialog" aria-modal="true" aria-labelledby="bkm-contact-title" onClick={onClose}>
      <div className="bkm-contactcard" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="bkm-lbbtn bkm-contactclose" aria-label="Close contact panel" onClick={onClose}>
          ×
        </button>
        <h3 id="bkm-contact-title">Let’s build something.</h3>
        <p>Send a quick note and I’ll get back to you. Your email composer opens with the draft ready to send.</p>
        <form className="bkm-contactform" onSubmit={onSubmit}>
          <input name="name" aria-label="Your name" placeholder="Your name" maxLength={80} required />
          <input name="contactEmail" type="email" aria-label="Your email" placeholder="Your email" maxLength={120} required />
          <input type="hidden" name="subject" value="Portfolio contact" />
          <textarea name="message" aria-label="Message" placeholder="Tell me what you’d like to build…" maxLength={2000} required />
          <button type="submit" className="bkm-contactsubmit">
            Open email draft ↗
          </button>
        </form>
        <div className="bkm-contactlinks">
          {sanitizeEmail(email) && (
            <>
              <a className="bkm-contactlink" href={"mailto:" + sanitizeEmail(email)}>
                Email app <span aria-hidden="true">↗</span>
              </a>
              <a
                className="bkm-contactlink"
                href={"https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(sanitizeEmail(email))}
                target="_blank"
                rel={SAFE_EXTERNAL_REL}
              >
                Gmail web <span aria-hidden="true">↗</span>
              </a>
            </>
          )}
          {links.map((link) => {
            const safeHref = sanitizeHref(link.href)
            if (!safeHref) return null
            return (
              <a key={link.label} className="bkm-contactlink" href={safeHref} target="_blank" rel={SAFE_EXTERNAL_REL}>
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            )
          })}
          <button type="button" className="bkm-contactlink" onClick={onCopy}>
            Copy email <span aria-hidden="true">⧉</span>
          </button>
        </div>
      </div>
    </div>
  )
}
