import { useEffect, useState } from "react"
import { BEYOND_CODE_CATALOG, BEYOND_CODE_GAMES, BEYOND_CODE_LESSONS, type BeyondCodeGame } from "../../data/beyond-code"

type BeyondCodeModalProps = {
  onClose: () => void
}

export default function BeyondCodeModal({ onClose }: BeyondCodeModalProps) {
  const [selectedGame, setSelectedGame] = useState<BeyondCodeGame | null>(null)
  const [featuredIndex, setFeaturedIndex] = useState(0)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [onClose])

  const featuredGame = BEYOND_CODE_GAMES[featuredIndex] || BEYOND_CODE_GAMES[0]

  return (
    <div id="bkm-beyond-code" className="bkm-beyond" role="dialog" aria-modal="true" aria-labelledby="bkm-beyond-title">
      <header className="bkm-beyond-head">
        <h2 id="bkm-beyond-title" className="bkm-beyond-title">
          Beyond Code
        </h2>
        <button type="button" className="bkm-beyond-back" onClick={onClose}>
          Back to portfolio
        </button>
      </header>

      <main className="bkm-beyond-body">
        <section className="bkm-beyond-games" aria-labelledby="bkm-beyond-games-title">
          <div className="bkm-beyond-hero" aria-label="Chetan and his PlayStation setup">
            <div>
              <p className="bkm-mono bkm-beyond-kicker">( A personal archive )</p>
              <h3 id="bkm-beyond-games-title">Beyond code.</h3>
              <p className="bkm-beyond-intro">
                Gaming lives in the hours that are already free — it never takes the place of my work or studies. When I have time to spare, this is what I choose to do with it.
              </p>
            </div>
            <div className="bkm-ps5" aria-label="Illustration of a PS5 Slim and DualSense controller">
              <svg viewBox="0 0 500 380" role="img" aria-hidden="true">
                <g className="bkm-console">
                  <path d="M145 38c-20 12-29 34-29 66v184c0 25 14 40 37 44l49 9V88c0-32-18-55-57-50Z" fill="#f4f1e8" stroke="#11131b" strokeWidth="6" />
                  <path d="M355 38c20 12 29 34 29 66v184c0 25-14 40-37 44l-49 9V88c0-32 18-55 57-50Z" fill="#d4d4d8" stroke="#11131b" strokeWidth="6" />
                  <path d="M192 48c36 13 80 13 116 0v280c-36 12-80 12-116 0Z" fill="#171920" stroke="#0b0c11" strokeWidth="5" />
                  <path d="M197 72c34 11 72 11 106 0" fill="none" stroke="#657cff" strokeWidth="5" opacity=".9" />
                  <path d="M206 328h88" stroke="#0b0c11" strokeWidth="10" strokeLinecap="round" />
                </g>
                <g className="bkm-controller">
                  <path d="M235 278c-8-31 10-53 41-53h108c31 0 49 22 41 53l-9 33c-4 14-20 19-31 9l-29-27h-67l-29 27c-11 10-27 5-31-9Z" fill="#f4f1e8" stroke="#11131b" strokeWidth="6" />
                  <path d="M278 251h31M293 236v31" stroke="#151821" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="335" cy="267" r="14" fill="#181b24" />
                  <circle cx="395" cy="267" r="14" fill="#181b24" />
                  <circle cx="418" cy="254" r="5" fill="#304bbd" />
                  <circle cx="431" cy="267" r="5" fill="#d94a5c" />
                  <circle cx="418" cy="280" r="5" fill="#5ba36c" />
                  <circle cx="405" cy="267" r="5" fill="#d5ae48" />
                </g>
              </svg>
            </div>
          </div>

          <p className="bkm-beyond-intro">
            I started gaming on my phone as a small escape from the physical noise of everyday life. In <strong>May 2025</strong>, I moved to a <strong>PS5 Slim with 1TB of storage</strong>, and that escape became a deeper interest in systems, feedback loops, timing and the small decisions that can change an entire experience.
          </p>
          <p className="bkm-beyond-setup">
            I usually play in <strong>4K</strong> on a 75-inch Samsung <strong>QLED</strong> TV. We chose QLED for its strong colour and contrast over long sessions, without the long-term concerns that made OLED less appealing to us. For competitive games I switch to <strong>2K</strong>; for demanding games such as GTA VI, I use <strong>1080p</strong> when I want a longer session. The way I play reflects the way I build: curious about systems, attentive to detail, and always looking for the small choice that changes what comes next.
          </p>

          <section className="bkm-beyond-feature" aria-labelledby="bkm-beyond-feature-title">
            <div className="bkm-beyond-feature-head">
              <h4 id="bkm-beyond-feature-title">Featured frame</h4>
              <div className="bkm-beyond-controls">
                <button
                  type="button"
                  aria-label="Previous featured game"
                  onClick={() => setFeaturedIndex((i) => (i - 1 + BEYOND_CODE_GAMES.length) % BEYOND_CODE_GAMES.length)}
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Next featured game"
                  onClick={() => setFeaturedIndex((i) => (i + 1) % BEYOND_CODE_GAMES.length)}
                >
                  →
                </button>
              </div>
            </div>
            <article className="bkm-beyond-frame">
              <img src={featuredGame.cover} alt={featuredGame.title + " cover"} decoding="async" />
              <div>
                <p className="bkm-mono bkm-beyond-kicker">
                  ( Frame {String(featuredIndex + 1).padStart(2, "0")} / {BEYOND_CODE_GAMES.length} )
                </p>
                <h5>{featuredGame.title}</h5>
                <p>{featuredGame.learned}</p>
              </div>
            </article>
          </section>

          <div className="bkm-beyond-lessons">
            {BEYOND_CODE_LESSONS.map(([genre, text]) => (
              <article key={genre} className="bkm-beyond-lesson">
                <h5>{genre}</h5>
                <p>{text}</p>
              </article>
            ))}
          </div>

          <section className="bkm-beyond-catalog" aria-labelledby="bkm-beyond-catalog-title">
            <h4 id="bkm-beyond-catalog-title">The wider list.</h4>
            {BEYOND_CODE_CATALOG.map(([genre, titles]) => (
              <p key={genre}>
                <strong>{genre}:</strong> {titles}
              </p>
            ))}
          </section>

          <div className="bkm-beyond-grid">
            {BEYOND_CODE_GAMES.map((game) => (
              <button
                key={game.title}
                type="button"
                className="bkm-game-card"
                onClick={() => setSelectedGame(game)}
                aria-label={"Open " + game.title + " details"}
              >
                <div className="bkm-game-fallback">{game.title}</div>
                <img
                  src={game.cover}
                  alt={game.title + " cover"}
                  loading="lazy"
                  decoding="async"
                  onError={(event) => {
                    event.currentTarget.style.display = "none"
                  }}
                />
                <div className="bkm-game-name">{game.title}</div>
              </button>
            ))}
          </div>

          {selectedGame && (
            <article className="bkm-game-inline" aria-live="polite">
              <img src={selectedGame.cover} alt={selectedGame.title + " cover"} decoding="async" />
              <div>
                <p className="bkm-mono bkm-beyond-kicker">( What stayed with me )</p>
                <h5>{selectedGame.title}</h5>
                <p>{selectedGame.learned}</p>
              </div>
            </article>
          )}
          <p className="bkm-beyond-teaser">…and 38 more worlds explored. The list never really stops growing.</p>
        </section>

        <section className="bkm-beyond-contact" aria-labelledby="bkm-beyond-contact-title">
          <h4 id="bkm-beyond-contact-title">Find me as a gamer.</h4>
          <p>Want to squad up or just check out my stats?</p>
          <a className="bkm-psn" href="https://profile.playstation.com/Weeber_143" target="_blank" rel="noopener noreferrer">
            ○ <span>Weeber_143 on PSN ↗</span>
          </a>
        </section>
      </main>
    </div>
  )
}
