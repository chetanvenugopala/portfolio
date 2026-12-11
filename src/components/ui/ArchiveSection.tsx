import { memo, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react"
import { TRACK } from "../../lib/bunkum-engine"
import type { El, WallItem } from "../../types/portfolio"

type ArchiveSectionProps = {
  height: string
  mode: string
  focus: number
  wallItems: WallItem[]
  projectCount: number
  reg: (key: string) => (el: El | null) => void
  onGridDown: (ev: ReactPointerEvent<HTMLDivElement>) => void
  onOpenCell: (ev: { currentTarget: Element }) => void
  onSetFocus: (index: number) => void
  onStepFocus: (delta: number) => void
  onOpenLightbox: (index: number) => void
  onBrowseArchive: () => void
  onShowFeatured: () => void
}

const POOL_C = 16
const POOL_R = 10
const bg = (k: string) => ({ backgroundImage: "var(--bk-" + k + ")" }) as CSSProperties

function ArchiveSection({
  height,
  mode,
  focus,
  wallItems,
  projectCount,
  reg,
  onGridDown,
  onOpenCell,
  onSetFocus,
  onStepFocus,
  onOpenLightbox,
  onBrowseArchive,
  onShowFeatured,
}: ArchiveSectionProps) {
  const stage = { height } as CSSProperties
  const projectFrames = wallItems.slice(0, Math.max(1, projectCount * 3))
  const row = (n: number, from: number) => Array.from({ length: n }, (_, j) => (from + j * 5) % projectFrames.length)
  const safeFocus = focus % projectFrames.length
  const focusedItem = projectFrames[safeFocus] || projectFrames[0]

  return (
    <section
      ref={reg("archive")}
      className="bkm-track bkm-arch"
      data-mode={mode}
      style={{ height: "calc(" + height + " * " + TRACK.archive + ")" }}
      aria-labelledby="bkm-archive"
    >
      <div className="bkm-stage bkm-stars" style={stage} onPointerDown={onGridDown}>
        <div className="bkm-grid" aria-hidden={mode !== "grid"}>
          {Array.from({ length: POOL_C * POOL_R }, (_, k) => (
            <button
              key={k}
              type="button"
              className="bkm-cell"
              data-cell=""
              data-k="0"
              data-cursor="Look closer"
              tabIndex={mode === "grid" && k % 9 === 4 && k < 80 ? 0 : -1}
              aria-label="Open archive frame"
              onClick={onOpenCell}
            >
              <i />
            </button>
          ))}
        </div>

        <div className="bkm-pv">
          <div className="bkm-pvrow">
            {row(3, safeFocus + 1).map((k, j) => (
              <button
                key={"l" + j}
                type="button"
                data-side={j > 0 ? "outer" : "inner"}
                aria-label={"Show " + projectFrames[k].title}
                data-cursor="Show"
                style={{ ...bg(projectFrames[k].key), right: "calc(50% + min(24vh, 34vw) * .62 + " + (4 + j * 10) + "vw)" }}
                onClick={() => onSetFocus(k)}
                tabIndex={mode === "preview" ? 0 : -1}
              />
            ))}
            {row(3, safeFocus + 3).map((k, j) => (
              <button
                key={"r" + j}
                type="button"
                data-side={j > 0 ? "outer" : "inner"}
                aria-label={"Show " + projectFrames[k].title}
                data-cursor="Show"
                style={{ ...bg(projectFrames[k].key), left: "calc(50% + min(24vh, 34vw) * .62 + " + (4 + j * 10) + "vw)" }}
                onClick={() => onSetFocus(k)}
                tabIndex={mode === "preview" ? 0 : -1}
              />
            ))}
          </div>

          <button
            type="button"
            className="bkm-pvbig bkm-hit"
            style={bg(focusedItem.key)}
            aria-label={"Open " + focusedItem.title + " full size"}
            data-cursor="Open"
            onClick={() => onOpenLightbox(safeFocus)}
          />
          <span className="bkm-pvcap bkm-mono">{focusedItem.title}</span>
          <div className="bkm-pvcontrols" aria-label="Archive controls">
            <button type="button" className="bkm-archcontrol" aria-label="Previous frame" onClick={() => onStepFocus(-1)}>
              ←
            </button>
            <button type="button" className="bkm-archcontrol" onClick={() => onOpenLightbox(safeFocus)}>
              Open frame
            </button>
            <button type="button" className="bkm-archcontrol" aria-label="Next frame" onClick={() => onStepFocus(1)}>
              →
            </button>
            <button type="button" className="bkm-archcontrol bkm-archcontrol-primary" onClick={onBrowseArchive}>
              Explore all
            </button>
          </div>
        </div>

        <button type="button" className="bkm-archcontrol bkm-gridback" onClick={onShowFeatured}>
          ← Featured frame
        </button>
        <h2 id="bkm-archive" className="bkm-archtitle">
          Archive
        </h2>
        <span ref={reg("count")} className="bkm-count bkm-mono" aria-hidden="true">
          Frame 0001 / {("000" + wallItems.length).slice(-4)}
        </span>
      </div>
    </section>
  )
}

export default memo(ArchiveSection)
