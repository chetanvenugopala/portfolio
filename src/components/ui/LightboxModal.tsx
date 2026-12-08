import type { LightboxItem } from "../../types/portfolio"

type LightboxModalProps = {
  item: LightboxItem
  index: number
  total: number
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

export default function LightboxModal({ item, index, total, onClose, onPrev, onNext }: LightboxModalProps) {
  return (
    <div className="bkm-lb" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <button type="button" className="bkm-lbbtn bkm-lbclose" aria-label="Close modal" onClick={onClose}>
        ×
      </button>
      <figure onClick={(e) => e.stopPropagation()}>
        <img key={index} src={item.src} alt={item.title} width={460} height={460} />
        <div className="bkm-lbinfo">
          <h3 className="bkm-lbtitle">{item.title}</h3>
          {item.subtitle && <div className="bkm-lbsub bkm-mono">{item.subtitle}</div>}
          {item.summary && <p className="bkm-lbdesc">{item.summary}</p>}
          {item.href && (
            <a className="bkm-lbext bkm-mono" href={item.href} target="_blank" rel="noreferrer">
              {item.ctaLabel || "View on GitHub ↗"}
            </a>
          )}
        </div>
        <figcaption>
          <button type="button" className="bkm-lbbtn" aria-label="Previous" onClick={onPrev}>
            ←
          </button>
          <span className="bkm-mono">
            {index + 1} / {total}
          </span>
          <button type="button" className="bkm-lbbtn" aria-label="Next" onClick={onNext}>
            →
          </button>
        </figcaption>
      </figure>
    </div>
  )
}
