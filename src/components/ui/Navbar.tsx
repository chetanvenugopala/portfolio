import type { CSSProperties } from "react"

type NavbarProps = {
  title: string
  year: string
  themeName: string
  beyondCodeOpen: boolean
  onJump: (section: string) => void
  onOpenBeyondCode: () => void
  onRotateTheme: () => void
}

const roll = (text: string) => (
  <span className="bkm-roll" aria-hidden="true" style={{ "--n": text.length } as CSSProperties}>
    {text.split("").map((ch, i) => (
      <span key={i} style={{ "--i": i } as CSSProperties}>
        {ch === " " ? "\u00A0" : ch}
      </span>
    ))}
  </span>
)

const NAV_ITEMS: readonly [string, string][] = [
  ["studio", "About"],
  ["index", "Index"],
  ["archive", "Archive"],
]

export default function Navbar({
  title,
  year,
  themeName,
  beyondCodeOpen,
  onJump,
  onOpenBeyondCode,
  onRotateTheme,
}: NavbarProps) {
  return (
    <div className="bkm-chrome">
      <nav className="bkm-nav" aria-label="Main">
        <button
          type="button"
          className="bkm-pill bkm-brand"
          data-magnet=""
          aria-label={title.toUpperCase() + ", back to top"}
          onClick={() => onJump("hero")}
        >
          <span>{title.toUpperCase()}</span>
          <small>©{year}</small>
        </button>

        {NAV_ITEMS.map(([k, label]) => (
          <button key={k} type="button" className="bkm-pill bkm-link" data-magnet="" aria-label={label} onClick={() => onJump(k)}>
            {roll(label)}
          </button>
        ))}

        <button
          type="button"
          className="bkm-pill bkm-link bkm-more-tab"
          data-magnet=""
          aria-label="Beyond Code"
          aria-expanded={beyondCodeOpen}
          aria-controls="bkm-beyond-code"
          onClick={onOpenBeyondCode}
        >
          {roll("Beyond Code")}
        </button>

        <button
          type="button"
          className="bkm-pill bkm-badge"
          data-cursor={"Theme: " + themeName}
          aria-label={"Change colours (now " + themeName + ")"}
          onClick={onRotateTheme}
        >
          <svg viewBox="0 0 30 30" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <ellipse
                key={k}
                cx="15"
                cy="8.6"
                rx="3.6"
                ry="6"
                fill="currentColor"
                transform={"rotate(" + k * 60 + " 15 15)"}
                opacity={k % 2 ? 0.55 : 1}
              />
            ))}
            <circle cx="15" cy="15" r="3.4" fill="var(--pill-bg)" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </nav>
    </div>
  )
}
