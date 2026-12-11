import { memo, type CSSProperties } from "react"
import { STICKERS } from "./bunkum-assets"
import { SIG_CHETAN } from "../../lib/bunkum-engine"
import { sanitizeHref } from "../../lib/security"
import type { El, WallItem } from "../../types/portfolio"

type FooterSectionProps = {
  name: string
  year: string
  location: string
  email: string
  cvUrl?: string | null
  letter: string
  wallItems: WallItem[]
  reg: (key: string) => (el: El | null) => void
  onOpenLightbox: (index: number) => void
  onOpenContact: () => void
  onCopyEmail: () => void
  onJumpTop: () => void
}

const bg = (k: string) => ({ backgroundImage: "var(--bk-" + k + ")" }) as CSSProperties

function FooterSection({
  name,
  year,
  location,
  email,
  cvUrl,
  letter,
  wallItems,
  reg,
  onOpenLightbox,
  onOpenContact,
  onCopyEmail,
  onJumpTop,
}: FooterSectionProps) {
  const fanKeys = [wallItems[3]?.key || wallItems[0].key, wallItems[6]?.key || wallItems[0].key, wallItems[0].key]
  const closingText = letter
    ? letter.split("\n\n").slice(-1)[0]
    : "Always learning, building and exploring new ideas in software, AI and connected technology."

  return (
    <footer ref={reg("foot")} className="bkm-foot bkm-speck" aria-labelledby="bkm-foot">
      <h2 id="bkm-foot" className="bkm-big">
        Got an idea
        <br />
        to build?
      </h2>

      <button type="button" className="bkm-fan" data-cursor="Fan out" aria-label="Open featured project cards" onClick={() => onOpenLightbox(0)}>
        <i style={{ ...bg(fanKeys[0]), "--r": "-11deg" } as CSSProperties} />
        <i style={{ ...bg(fanKeys[1]), "--r": "9deg" } as CSSProperties} />
        <i style={{ ...bg(fanKeys[2]), "--r": "-2deg" } as CSSProperties} />
        <img src={STICKERS.s2} alt="" width={196} height={300} loading="lazy" decoding="async" />
      </button>

      <p className="bkm-sub">{closingText}</p>

      <div className="bkm-ctas">
        <button type="button" className="bkm-pill bkm-cta" data-magnet="" data-cursor="Contact" onClick={onOpenContact}>
          <span>
            Contact me <span aria-hidden="true">↗</span>
          </span>
        </button>
        {sanitizeHref(cvUrl, { allowRelative: true }) && (
          <a
            href={sanitizeHref(cvUrl, { allowRelative: true })}
            download="Chetan_Venugopala_Resume.pdf"
            className="bkm-pill bkm-cta bkm-ghost"
            data-magnet=""
            data-cursor="Download"
          >
            <span>
              Resume <span aria-hidden="true">↓</span>
            </span>
          </a>
        )}
        <button type="button" className="bkm-pill bkm-cta bkm-ghost" data-magnet="" data-cursor="Copy" onClick={onCopyEmail}>
          <span>{email}</span>
        </button>
      </div>

      <div className="bkm-strip" aria-hidden="true">
        {[0, 1].map((n) => (
          <div key={n}>
            {wallItems.map((w, i) => (
              <i key={w.key} style={{ ...bg(w.key), "--t": ((i % 5) - 2) * 4 + "deg" } as CSSProperties} />
            ))}
          </div>
        ))}
      </div>

      <div className="bkm-legal">
        <svg className="bkm-sig" viewBox="0 0 220 90" aria-label={name + " signature"} role="img">
          <path d={SIG_CHETAN} />
        </svg>
        <span className="bkm-mono">
          © {year} {name} · {location}
        </span>
        <button type="button" className="bkm-top bkm-mono" data-cursor="Wheee" onClick={onJumpTop}>
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}

export default memo(FooterSection)
