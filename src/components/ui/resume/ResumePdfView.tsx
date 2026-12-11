import { RESUME_DATA } from "../../../data/resume"
import { SAFE_EXTERNAL_REL } from "../../../lib/security"

type ResumePdfViewProps = {
  pdfHref?: string
  onSwitchInteractive: () => void
}

export default function ResumePdfView({ pdfHref, onSwitchInteractive }: ResumePdfViewProps) {
  if (!pdfHref) {
    return (
      <div className="bkm-rv-pdfwrap">
        <div className="bkm-rv-pdffallback">
          <p>Resume PDF URL is unavailable.</p>
          <button type="button" className="bkm-rv-toolbtn" onClick={onSwitchInteractive}>
            Use Interactive Viewer
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bkm-rv-pdfwrap">
      <div className="bkm-rv-pdfbar">
        <span className="bkm-mono">Viewing {RESUME_DATA.pdfFileName}</span>
        <div className="bkm-rv-pdfbar-actions">
          <a href={pdfHref} target="_blank" rel={SAFE_EXTERNAL_REL} className="bkm-rv-toolbtn">
            Open in new tab ↗
          </a>
          <button type="button" className="bkm-rv-toolbtn" onClick={onSwitchInteractive}>
            Switch to Interactive
          </button>
        </div>
      </div>
      <div className="bkm-rv-pdfframe">
        <object data={`${pdfHref}#view=FitH`} type="application/pdf" aria-label="Chetan Venugopala Resume PDF">
          <iframe src={pdfHref} title="Chetan Venugopala Resume PDF" />
          <div className="bkm-rv-pdffallback">
            <p>Your browser couldn’t display the inline PDF preview.</p>
            <div className="bkm-rv-pdfbar-actions">
              <a href={pdfHref} target="_blank" rel={SAFE_EXTERNAL_REL} className="bkm-rv-dl">
                Open PDF ↗
              </a>
              <button type="button" className="bkm-rv-toolbtn" onClick={onSwitchInteractive}>
                Use Interactive Viewer
              </button>
            </div>
          </div>
        </object>
      </div>
    </div>
  )
}
