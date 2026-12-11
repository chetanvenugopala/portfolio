import type { RefObject } from "react"
import { RESUME_FOCUS_OPTIONS, type ResumeFocus } from "../../../data/resume"
import { RESUME_SECTIONS } from "./resume-utils"

type ResumeSidebarProps = {
  searchRef: RefObject<HTMLInputElement | null>
  query: string
  focus: ResumeFocus
  activeSection: string
  zoom: 0.9 | 1 | 1.1
  stats: { projectMatches: number; skillMatches: number; certMatches: number }
  hasActiveFilter: boolean
  onQueryChange: (value: string) => void
  onFocusChange: (focus: ResumeFocus) => void
  onJumpToSection: (id: string) => void
  onZoomChange: (zoom: 0.9 | 1 | 1.1) => void
  onClearFilters: () => void
}

export default function ResumeSidebar({
  searchRef,
  query,
  focus,
  activeSection,
  zoom,
  stats,
  hasActiveFilter,
  onQueryChange,
  onFocusChange,
  onJumpToSection,
  onZoomChange,
  onClearFilters,
}: ResumeSidebarProps) {
  return (
    <aside className="bkm-rv-rail" aria-label="Resume controls and navigation">
      <div className="bkm-rv-railcard">
        <label className="bkm-rv-searchwrap">
          <span className="bkm-sr">Search resume</span>
          <input
            ref={searchRef}
            type="search"
            className="bkm-rv-search"
            value={query}
            maxLength={120}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search skill, project, cert… (/)"
          />
        </label>

        <div className="bkm-rv-railblock">
          <span className="bkm-mono bkm-rv-raillabel">( Role Lens )</span>
          <div className="bkm-rv-lenses" role="group" aria-label="Filter by role focus">
            {RESUME_FOCUS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="bkm-rv-lens"
                data-active={focus === opt.id ? "" : undefined}
                onClick={() => onFocusChange(opt.id)}
                title={opt.hint}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <nav className="bkm-rv-railblock bkm-rv-toc" aria-label="Resume sections">
          <span className="bkm-mono bkm-rv-raillabel">( Sections )</span>
          {RESUME_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className="bkm-rv-tocbtn"
              data-active={activeSection === sec.id ? "" : undefined}
              onClick={() => onJumpToSection(sec.id)}
            >
              <span className="bkm-mono">{sec.code}</span>
              <span>{sec.label}</span>
            </button>
          ))}
        </nav>

        <div className="bkm-rv-railblock bkm-rv-hide-md">
          <span className="bkm-mono bkm-rv-raillabel">( Sheet Zoom )</span>
          <div className="bkm-rv-zoom">
            {([0.9, 1, 1.1] as const).map((z) => (
              <button
                key={z}
                type="button"
                className="bkm-rv-zoombtn"
                data-active={zoom === z ? "" : undefined}
                onClick={() => onZoomChange(z)}
              >
                {Math.round(z * 100)}%
              </button>
            ))}
          </div>
        </div>

        <div className="bkm-rv-railstats bkm-mono">
          <span>
            {stats.projectMatches} {stats.projectMatches === 1 ? "project" : "projects"} ·{" "}
            {stats.skillMatches} {stats.skillMatches === 1 ? "skill" : "skills"} ·{" "}
            {stats.certMatches} {stats.certMatches === 1 ? "cert" : "certs"}
          </span>
          {hasActiveFilter && (
            <button type="button" className="bkm-rv-clear" onClick={onClearFilters}>
              Reset filters ×
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
