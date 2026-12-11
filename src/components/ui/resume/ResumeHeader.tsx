import { RESUME_DATA } from "../../../data/resume"
import type { ResumeSheetTone, ResumeViewMode } from "./resume-utils"

type ResumeHeaderProps = {
  viewMode: ResumeViewMode
  sheetTone: ResumeSheetTone
  pdfHref?: string
  copiedKey: string | null
  onChangeViewMode: (mode: ResumeViewMode) => void
  onToggleTone: () => void
  onCopyPlainText: () => void
  onPrint: () => void
  onClose: () => void
}

export default function ResumeHeader({
  viewMode,
  sheetTone,
  pdfHref,
  copiedKey,
  onChangeViewMode,
  onToggleTone,
  onCopyPlainText,
  onPrint,
  onClose,
}: ResumeHeaderProps) {
  return (
    <header className="bkm-rv-head">
      <div className="bkm-rv-brand">
        <span className="bkm-rv-dot" aria-hidden="true" />
        <div>
          <h2 id="bkm-rv-title" className="bkm-rv-title">
            Resume · {RESUME_DATA.name}
          </h2>
          <p className="bkm-mono bkm-rv-sub">
            {RESUME_DATA.headline} · 8.5 CGPA · {RESUME_DATA.updatedLabel}
          </p>
        </div>
      </div>

      <div className="bkm-rv-actions">
        <div className="bkm-rv-seg" role="tablist" aria-label="Resume view mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "interactive"}
            className="bkm-rv-segbtn"
            data-active={viewMode === "interactive" ? "" : undefined}
            onClick={() => onChangeViewMode("interactive")}
          >
            Interactive
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "pdf"}
            className="bkm-rv-segbtn"
            data-active={viewMode === "pdf" ? "" : undefined}
            onClick={() => onChangeViewMode("pdf")}
          >
            Original PDF
          </button>
        </div>

        {viewMode === "interactive" && (
          <>
            <button
              type="button"
              className="bkm-rv-toolbtn"
              onClick={onToggleTone}
              aria-label={`Switch sheet to ${sheetTone === "paper" ? "dark ink" : "paper"} mode`}
              title="Toggle Paper / Dark sheet"
            >
              {sheetTone === "paper" ? "◐ Ink" : "◑ Paper"}
            </button>

            <button type="button" className="bkm-rv-toolbtn bkm-rv-hide-sm" onClick={onCopyPlainText}>
              {copiedKey === "ats" ? "Copied ✓" : "Copy Text"}
            </button>

            <button type="button" className="bkm-rv-toolbtn bkm-rv-hide-sm" onClick={onPrint}>
              Print
            </button>
          </>
        )}

        {pdfHref && (
          <a href={pdfHref} download={RESUME_DATA.pdfFileName} className="bkm-rv-dl">
            Download PDF ↓
          </a>
        )}

        <button type="button" className="bkm-beyond-back" onClick={onClose}>
          Back to portfolio
        </button>
      </div>
    </header>
  )
}
