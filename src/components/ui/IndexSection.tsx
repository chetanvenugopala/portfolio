import { memo } from "react"
import type { El, IndexRowItem } from "../../types/portfolio"

type IndexSectionProps = {
  projectRows: IndexRowItem[]
  certRows: IndexRowItem[]
  reg: (key: string) => (el: El | null) => void
  onOpenLightbox: (index: number) => void
}

const Arrow = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M2 10h15M12 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

function IndexSection({ projectRows, certRows, reg, onOpenLightbox }: IndexSectionProps) {
  return (
    <section ref={reg("index")} className="bkm-index bkm-stars" aria-labelledby="bkm-index-title">
      <h2 id="bkm-index-title" className="bkm-h2">
        Index<sup>( projects &amp; certs )</sup>
      </h2>

      <div className="bkm-group">
        <div className="bkm-ghead bkm-mono">
          <span>( 01 · Selected Projects )</span>
          <span>{projectRows.length} builds</span>
        </div>
        <div className="bkm-thead" aria-hidden="true">
          <span>Project</span>
          <span>Stack</span>
          <span>Year</span>
          <span />
        </div>
        <div role="list">
          {projectRows.map((rowItem) => (
            <button
              key={rowItem.name}
              type="button"
              role="listitem"
              className="bkm-row"
              data-cursor="Open"
              onClick={() => onOpenLightbox(rowItem.lbIndex)}
            >
              <span>{rowItem.name}</span>
              <span className="bkm-dim">{rowItem.meta}</span>
              <span className="bkm-dim">{rowItem.year}</span>
              <span className="bkm-arrow">
                <Arrow />
              </span>
            </button>
          ))}
        </div>
      </div>

      {certRows.length > 0 && (
        <div className="bkm-group">
          <div className="bkm-ghead bkm-mono">
            <span>( 02 · Certifications )</span>
            <span>{certRows.length} credentials</span>
          </div>
          <div className="bkm-thead" aria-hidden="true">
            <span>Course</span>
            <span>Issuer</span>
            <span>Issued</span>
            <span />
          </div>
          <div role="list">
            {certRows.map((rowItem) => (
              <button
                key={rowItem.name}
                type="button"
                role="listitem"
                className="bkm-row"
                data-cursor="Open"
                onClick={() => onOpenLightbox(rowItem.lbIndex)}
              >
                <span>{rowItem.name}</span>
                <span className="bkm-dim">{rowItem.meta}</span>
                <span className="bkm-dim">{rowItem.year}</span>
                <span className="bkm-arrow">
                  <Arrow />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default memo(IndexSection)
