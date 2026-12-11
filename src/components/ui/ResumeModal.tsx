import { useEffect, useMemo, useRef, useState } from "react"
import { RESUME_DATA, RESUME_FOCUS_OPTIONS, type ResumeFocus } from "../../data/resume"
import { sanitizeHref } from "../../lib/security"
import ResumeHeader from "./resume/ResumeHeader"
import ResumePdfView from "./resume/ResumePdfView"
import ResumeSheet from "./resume/ResumeSheet"
import ResumeSidebar from "./resume/ResumeSidebar"
import {
  RESUME_SECTIONS,
  buildPlainTextResume,
  matchesFocusFilter,
  matchesSkillTag,
  matchesText,
  normalizeQuery,
  type ResumeSheetTone,
  type ResumeViewMode,
} from "./resume/resume-utils"

type ResumeModalProps = {
  cvUrl?: string | null
  onClose: () => void
  onOpenBeyondCode?: () => void
  onNotify?: (message: string) => void
}

export default function ResumeModal({ cvUrl, onClose, onOpenBeyondCode, onNotify }: ResumeModalProps) {
  const [viewMode, setViewMode] = useState<ResumeViewMode>("interactive")
  const [sheetTone, setSheetTone] = useState<ResumeSheetTone>("paper")
  const [focus, setFocus] = useState<ResumeFocus>("all")
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [zoom, setZoom] = useState<0.9 | 1 | 1.1>(1)
  const [activeSection, setActiveSection] = useState<string>(RESUME_SECTIONS[0].id)
  const [expandedProject, setExpandedProject] = useState<string | null>("Classmark")
  const [showEarlierEdu, setShowEarlierEdu] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const modalRef = useRef<HTMLDivElement | null>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)
  const copyTimer = useRef(0)

  const pdfHref = sanitizeHref(cvUrl || RESUME_DATA.pdfUrl, { allowRelative: true })
  const queryNorm = normalizeQuery(query)
  const activeSkillNorm = selectedSkill ? normalizeQuery(selectedSkill) : ""

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")
      if (ev.key === "Escape") {
        onClose()
        return
      }
      if (!typing && ev.key === "/") {
        ev.preventDefault()
        setViewMode("interactive")
        window.requestAnimationFrame(() => searchRef.current?.focus())
      } else if (!typing && (ev.key === "p" || ev.key === "P")) {
        setViewMode("pdf")
      } else if (!typing && (ev.key === "i" || ev.key === "I")) {
        setViewMode("interactive")
      }
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey)
      window.clearTimeout(copyTimer.current)
    }
  }, [onClose])

  useEffect(() => {
    const root = modalRef.current
    if (!root || viewMode !== "interactive") return
    const sectionEls = RESUME_SECTIONS.map((s) => root.querySelector<HTMLElement>(`#${s.id}`)).filter(
      (el): el is HTMLElement => Boolean(el),
    )
    if (!sectionEls.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveSection(visible[0].target.id)
      },
      { root, rootMargin: "-18% 0px -65% 0px", threshold: [0.05, 0.25] },
    )
    sectionEls.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [viewMode])

  const copyText = (key: string, text: string, label: string) => {
    const finish = () => {
      setCopiedKey(key)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopiedKey(null), 1800)
      onNotify?.(`Copied ${label}`)
    }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(finish, finish)
    else finish()
  }

  const jumpToSection = (id: string) => {
    setViewMode("interactive")
    setActiveSection(id)
    window.requestAnimationFrame(() => {
      const target = modalRef.current?.querySelector<HTMLElement>(`#${id}`)
      target?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

  const toggleSkill = (name: string) => {
    setSelectedSkill((prev) => (prev && normalizeQuery(prev) === normalizeQuery(name) ? null : name))
  }

  const stats = useMemo(() => {
    const projectMatches = RESUME_DATA.projects.filter(
      (p) =>
        matchesFocusFilter(p.focuses, focus) &&
        matchesSkillTag(p.tags, [p.name, p.subtitle, ...p.bullets], activeSkillNorm) &&
        matchesText([p.name, p.subtitle, p.typeLabel, ...p.bullets, ...p.tags], queryNorm),
    ).length
    const skillMatches = RESUME_DATA.skills.reduce(
      (acc, g) =>
        acc +
        g.items.filter(
          (i) =>
            matchesFocusFilter(i.focuses, focus) &&
            (!activeSkillNorm || normalizeQuery(i.name) === activeSkillNorm) &&
            matchesText([g.category, i.name], queryNorm),
        ).length,
      0,
    )
    const certMatches = RESUME_DATA.certifications.filter(
      (c) => matchesFocusFilter(c.focuses, focus) && matchesText([c.title, c.issuer, c.issued], queryNorm),
    ).length
    return { projectMatches, skillMatches, certMatches }
  }, [focus, activeSkillNorm, queryNorm])

  const hasActiveFilter = focus !== "all" || Boolean(selectedSkill) || Boolean(queryNorm)

  const clearFilters = () => {
    setFocus("all")
    setSelectedSkill(null)
    setQuery("")
  }

  const skillUsage = useMemo(() => {
    if (!selectedSkill) return []
    const hits: string[] = []
    RESUME_DATA.experience.forEach((exp) => {
      if (matchesSkillTag(exp.tags, [exp.role, ...exp.bullets], activeSkillNorm)) hits.push(exp.role)
    })
    RESUME_DATA.projects.forEach((proj) => {
      if (matchesSkillTag(proj.tags, [proj.name, proj.subtitle, ...proj.bullets], activeSkillNorm)) hits.push(proj.name)
    })
    return hits
  }, [selectedSkill, activeSkillNorm])

  return (
    <div
      id="bkm-resume-viewer"
      ref={modalRef}
      className="bkm-rv"
      data-tone={sheetTone}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bkm-rv-title"
    >
      <ResumeHeader
        viewMode={viewMode}
        sheetTone={sheetTone}
        pdfHref={pdfHref}
        copiedKey={copiedKey}
        onChangeViewMode={setViewMode}
        onToggleTone={() => setSheetTone((t) => (t === "paper" ? "ink" : "paper"))}
        onCopyPlainText={() => copyText("ats", buildPlainTextResume(), "plain-text resume")}
        onPrint={() => window.print()}
        onClose={onClose}
      />

      {viewMode === "pdf" ? (
        <ResumePdfView pdfHref={pdfHref} onSwitchInteractive={() => setViewMode("interactive")} />
      ) : (
        <div className="bkm-rv-layout">
          <ResumeSidebar
            searchRef={searchRef}
            query={query}
            focus={focus}
            activeSection={activeSection}
            zoom={zoom}
            stats={stats}
            hasActiveFilter={hasActiveFilter}
            onQueryChange={setQuery}
            onFocusChange={setFocus}
            onJumpToSection={jumpToSection}
            onZoomChange={setZoom}
            onClearFilters={clearFilters}
          />

          <main className="bkm-rv-canvas">
            {(selectedSkill || focus !== "all") && (
              <div className="bkm-rv-banner" role="status" aria-live="polite">
                <div>
                  {selectedSkill ? (
                    <>
                      <strong>Skill spotlight: {selectedSkill}</strong>
                      <span>
                        {skillUsage.length > 0
                          ? ` — Applied in ${skillUsage.join(", ")}`
                          : " — Highlighted in Skills Matrix"}
                      </span>
                    </>
                  ) : (
                    <>
                      <strong>Lens: {RESUME_FOCUS_OPTIONS.find((f) => f.id === focus)?.label}</strong>
                      <span> — {RESUME_FOCUS_OPTIONS.find((f) => f.id === focus)?.hint}</span>
                    </>
                  )}
                </div>
                <button type="button" className="bkm-rv-bannerbtn" onClick={clearFilters}>
                  Clear
                </button>
              </div>
            )}

            <ResumeSheet
              zoom={zoom}
              focus={focus}
              queryNorm={queryNorm}
              activeSkillNorm={activeSkillNorm}
              hasActiveFilter={hasActiveFilter}
              copiedKey={copiedKey}
              expandedProject={expandedProject}
              showEarlierEdu={showEarlierEdu}
              stats={stats}
              onToggleSkill={toggleSkill}
              onToggleProject={(name) => setExpandedProject((cur) => (cur === name ? null : name))}
              onToggleEarlierEdu={() => setShowEarlierEdu((v) => !v)}
              onCopyText={copyText}
              onOpenBeyondCode={onOpenBeyondCode}
            />
          </main>
        </div>
      )}
    </div>
  )
}
