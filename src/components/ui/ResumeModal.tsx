import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { RESUME_DATA, RESUME_FOCUS_OPTIONS, type ResumeFocus } from "../../data/resume"

type ResumeModalProps = {
  cvUrl?: string | null
  onClose: () => void
  onOpenBeyondCode?: () => void
  onNotify?: (message: string) => void
}

type ViewMode = "interactive" | "pdf"
type SheetTone = "paper" | "ink"

const SECTIONS = [
  { id: "resume-sec-overview", code: "01", label: "Overview" },
  { id: "resume-sec-education", code: "02", label: "Education" },
  { id: "resume-sec-experience", code: "03", label: "Experience" },
  { id: "resume-sec-projects", code: "04", label: "Projects" },
  { id: "resume-sec-skills", code: "05", label: "Skills" },
  { id: "resume-sec-certs", code: "06", label: "Certifications" },
  { id: "resume-sec-interests", code: "07", label: "Hobbies & Interests" },
] as const

const normalize = (value: string) => value.trim().toLowerCase()

function buildPlainTextResume() {
  const lines: string[] = [
    `${RESUME_DATA.name} — ${RESUME_DATA.headline}`,
    RESUME_DATA.contacts.map((c) => c.value).join(" | "),
    "",
    "SUMMARY",
    RESUME_DATA.summary,
    "",
    "EDUCATION",
    ...RESUME_DATA.education.map(
      (ed) => `${ed.institution} — ${ed.degree} (${ed.period})${ed.scoreLabel ? ` · ${ed.scoreLabel}` : ""}`,
    ),
    "",
    "EXPERIENCE",
    ...RESUME_DATA.experience.flatMap((exp) => [
      `${exp.role} — ${exp.organization} (${exp.period})`,
      ...exp.bullets.map((b) => `• ${b}`),
    ]),
    "",
    "PROJECTS",
    ...RESUME_DATA.projects.flatMap((p) => [
      `${p.name} — ${p.subtitle} [${p.typeLabel}]`,
      ...p.bullets.map((b) => `• ${b}`),
      `  GitHub: ${p.githubUrl}`,
    ]),
    "",
    "SKILLS",
    ...RESUME_DATA.skills.map((g) => `${g.category}: ${g.items.map((i) => i.name).join(", ")}`),
    "",
    "CERTIFICATIONS",
    ...RESUME_DATA.certifications.map(
      (c) => `• ${c.title} — ${c.issuer}${c.issued ? ` (${c.issued})` : ""}`,
    ),
    "",
    "INTERESTS",
    RESUME_DATA.interests.join(" | "),
  ]
  return lines.join("\n")
}

export default function ResumeModal({ cvUrl, onClose, onOpenBeyondCode, onNotify }: ResumeModalProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("interactive")
  const [sheetTone, setSheetTone] = useState<SheetTone>("paper")
  const [focus, setFocus] = useState<ResumeFocus>("all")
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [zoom, setZoom] = useState<0.9 | 1 | 1.1>(1)
  const [activeSection, setActiveSection] = useState<string>(SECTIONS[0].id)
  const [expandedProject, setExpandedProject] = useState<string | null>("Classmark")
  const [showEarlierEdu, setShowEarlierEdu] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const modalRef = useRef<HTMLDivElement | null>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)
  const copyTimer = useRef(0)

  const pdfHref = cvUrl || RESUME_DATA.pdfUrl
  const q = normalize(query)
  const activeSkillNorm = selectedSkill ? normalize(selectedSkill) : ""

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
    const sectionEls = SECTIONS.map((s) => root.querySelector<HTMLElement>(`#${s.id}`)).filter(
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
    setSelectedSkill((prev) => (prev && normalize(prev) === normalize(name) ? null : name))
  }

  const matchesText = (parts: (string | undefined)[]) => {
    if (!q) return true
    return parts.some((p) => (p ? normalize(p).includes(q) : false))
  }

  const matchesSkillTag = (tags: string[], extraText: string[] = []) => {
    if (!activeSkillNorm) return true
    return (
      tags.some((t) => normalize(t) === activeSkillNorm || normalize(t).includes(activeSkillNorm)) ||
      extraText.some((txt) => normalize(txt).includes(activeSkillNorm))
    )
  }

  const matchesFocus = (focuses: Exclude<ResumeFocus, "all">[]) => {
    if (focus === "all") return true
    return focuses.includes(focus)
  }

  const stats = useMemo(() => {
    const projectMatches = RESUME_DATA.projects.filter(
      (p) =>
        matchesFocus(p.focuses) &&
        matchesSkillTag(p.tags, [p.name, p.subtitle, ...p.bullets]) &&
        matchesText([p.name, p.subtitle, p.typeLabel, ...p.bullets, ...p.tags]),
    ).length
    const skillMatches = RESUME_DATA.skills.reduce(
      (acc, g) =>
        acc +
        g.items.filter(
          (i) =>
            matchesFocus(i.focuses) &&
            (!activeSkillNorm || normalize(i.name) === activeSkillNorm) &&
            matchesText([g.category, i.name]),
        ).length,
      0,
    )
    const certMatches = RESUME_DATA.certifications.filter(
      (c) => matchesFocus(c.focuses) && matchesText([c.title, c.issuer, c.issued]),
    ).length
    return { projectMatches, skillMatches, certMatches }
  }, [focus, activeSkillNorm, q])

  const hasActiveFilter = focus !== "all" || Boolean(selectedSkill) || Boolean(q)

  const clearFilters = () => {
    setFocus("all")
    setSelectedSkill(null)
    setQuery("")
  }

  const skillUsage = useMemo(() => {
    if (!selectedSkill) return []
    const hits: string[] = []
    RESUME_DATA.experience.forEach((exp) => {
      if (matchesSkillTag(exp.tags, [exp.role, ...exp.bullets])) hits.push(exp.role)
    })
    RESUME_DATA.projects.forEach((proj) => {
      if (matchesSkillTag(proj.tags, [proj.name, proj.subtitle, ...proj.bullets])) hits.push(proj.name)
    })
    return hits
  }, [selectedSkill])

  const visibleEducation = showEarlierEdu ? RESUME_DATA.education : RESUME_DATA.education.filter((e) => e.isPrimary)
  const earlierCount = RESUME_DATA.education.length - 1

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
              onClick={() => setViewMode("interactive")}
            >
              Interactive
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "pdf"}
              className="bkm-rv-segbtn"
              data-active={viewMode === "pdf" ? "" : undefined}
              onClick={() => setViewMode("pdf")}
            >
              Original PDF
            </button>
          </div>

          {viewMode === "interactive" && (
            <>
              <button
                type="button"
                className="bkm-rv-toolbtn"
                onClick={() => setSheetTone((t) => (t === "paper" ? "ink" : "paper"))}
                aria-label={`Switch sheet to ${sheetTone === "paper" ? "dark ink" : "paper"} mode`}
                title="Toggle Paper / Dark sheet"
              >
                {sheetTone === "paper" ? "◐ Ink" : "◑ Paper"}
              </button>

              <button
                type="button"
                className="bkm-rv-toolbtn bkm-rv-hide-sm"
                onClick={() => copyText("ats", buildPlainTextResume(), "plain-text resume")}
              >
                {copiedKey === "ats" ? "Copied ✓" : "Copy Text"}
              </button>

              <button type="button" className="bkm-rv-toolbtn bkm-rv-hide-sm" onClick={() => window.print()}>
                Print
              </button>
            </>
          )}

          <a href={pdfHref} download={RESUME_DATA.pdfFileName} className="bkm-rv-dl">
            Download PDF ↓
          </a>

          <button type="button" className="bkm-beyond-back" onClick={onClose}>
            Back to portfolio
          </button>
        </div>
      </header>

      {viewMode === "pdf" ? (
        <div className="bkm-rv-pdfwrap">
          <div className="bkm-rv-pdfbar">
            <span className="bkm-mono">Viewing {RESUME_DATA.pdfFileName}</span>
            <div className="bkm-rv-pdfbar-actions">
              <a href={pdfHref} target="_blank" rel="noopener noreferrer" className="bkm-rv-toolbtn">
                Open in new tab ↗
              </a>
              <button type="button" className="bkm-rv-toolbtn" onClick={() => setViewMode("interactive")}>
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
                  <a href={pdfHref} target="_blank" rel="noopener noreferrer" className="bkm-rv-dl">
                    Open PDF ↗
                  </a>
                  <button type="button" className="bkm-rv-toolbtn" onClick={() => setViewMode("interactive")}>
                    Use Interactive Viewer
                  </button>
                </div>
              </div>
            </object>
          </div>
        </div>
      ) : (
        <div className="bkm-rv-layout">
          <aside className="bkm-rv-rail" aria-label="Resume controls and navigation">
            <div className="bkm-rv-railcard">
              <label className="bkm-rv-searchwrap">
                <span className="bkm-sr">Search resume</span>
                <input
                  ref={searchRef}
                  type="search"
                  className="bkm-rv-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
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
                      onClick={() => setFocus(opt.id)}
                      title={opt.hint}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <nav className="bkm-rv-railblock bkm-rv-toc" aria-label="Resume sections">
                <span className="bkm-mono bkm-rv-raillabel">( Sections )</span>
                {SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    className="bkm-rv-tocbtn"
                    data-active={activeSection === sec.id ? "" : undefined}
                    onClick={() => jumpToSection(sec.id)}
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
                      onClick={() => setZoom(z)}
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
                  <button type="button" className="bkm-rv-clear" onClick={clearFilters}>
                    Reset filters ×
                  </button>
                )}
              </div>
            </div>
          </aside>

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
                      <strong>
                        Lens: {RESUME_FOCUS_OPTIONS.find((f) => f.id === focus)?.label}
                      </strong>
                      <span> — {RESUME_FOCUS_OPTIONS.find((f) => f.id === focus)?.hint}</span>
                    </>
                  )}
                </div>
                <button type="button" className="bkm-rv-bannerbtn" onClick={clearFilters}>
                  Clear
                </button>
              </div>
            )}

            <article
              className="bkm-rv-sheet"
              style={{ "--rv-zoom": zoom } as CSSProperties}
              aria-label="Interactive Resume Sheet"
            >
              {/* 01 · Header & Summary */}
              <section id="resume-sec-overview" className="bkm-rv-sheethead">
                <div className="bkm-rv-sheettop">
                  <div>
                    <p className="bkm-mono bkm-rv-kicker">( Curriculum Vitae · {RESUME_DATA.updatedLabel} )</p>
                    <h1 className="bkm-rv-name">{RESUME_DATA.name}</h1>
                    <p className="bkm-rv-role">{RESUME_DATA.headline}</p>
                  </div>
                  <div className="bkm-rv-cgpabadge" title="Current undergraduate CGPA at CMR University">
                    <span className="bkm-mono">B.Tech CSE</span>
                    <strong>8.5 CGPA</strong>
                    <small>2025 – 2029</small>
                  </div>
                </div>

                <div className="bkm-rv-contacts">
                  {RESUME_DATA.contacts.map((c) => (
                    <div key={c.label} className="bkm-rv-chip">
                      {c.href ? (
                        <a
                          href={c.href}
                          target={c.href.startsWith("http") ? "_blank" : undefined}
                          rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                        >
                          <span className="bkm-mono bkm-rv-chiplab">{c.label}</span>
                          <span>{c.value}</span>
                        </a>
                      ) : (
                        <span className="bkm-rv-chipstatic">
                          <span className="bkm-mono bkm-rv-chiplab">{c.label}</span>
                          <span>{c.value}</span>
                        </span>
                      )}
                      {c.copyValue && (
                        <button
                          type="button"
                          className="bkm-rv-copybtn"
                          aria-label={`Copy ${c.label}`}
                          onClick={() => copyText(c.label, c.copyValue!, c.label.toLowerCase())}
                        >
                          {copiedKey === c.label ? "✓" : "⧉"}
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <p className="bkm-rv-summary">{RESUME_DATA.summary}</p>
              </section>

              {/* 02 · Education */}
              <section id="resume-sec-education" className="bkm-rv-sec">
                <div className="bkm-rv-sechead">
                  <h3 className="bkm-mono">( 02 · Education )</h3>
                  {earlierCount > 0 && (
                    <button
                      type="button"
                      className="bkm-rv-inlinebtn"
                      onClick={() => setShowEarlierEdu((v) => !v)}
                    >
                      {showEarlierEdu ? "Hide earlier schooling" : `Show earlier schooling (+${earlierCount})`}
                    </button>
                  )}
                </div>

                <div className="bkm-rv-edulist">
                  {visibleEducation.map((ed) => (
                    <article key={ed.institution} className="bkm-rv-educard" data-primary={ed.isPrimary ? "" : undefined}>
                      <div className="bkm-rv-rowhead">
                        <div>
                          <h4>{ed.institution}</h4>
                          <p className="bkm-rv-degree">{ed.degree}</p>
                        </div>
                        <div className="bkm-rv-meta">
                          <span className="bkm-mono">{ed.period}</span>
                          <span>{ed.location}</span>
                        </div>
                      </div>
                      {ed.scoreValue && ed.scoreMax && (
                        <div className="bkm-rv-meterwrap">
                          <div className="bkm-rv-meterhead">
                            <strong>{ed.scoreLabel}</strong>
                            <span className="bkm-mono">{Math.round((ed.scoreValue / ed.scoreMax) * 100)}% scale</span>
                          </div>
                          <div className="bkm-rv-meter" aria-hidden="true">
                            <span style={{ width: `${(ed.scoreValue / ed.scoreMax) * 100}%` }} />
                          </div>
                        </div>
                      )}
                      {ed.highlights && (
                        <ul className="bkm-rv-bullets">
                          {ed.highlights.map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))}
                </div>
              </section>

              {/* 03 · Experience */}
              <section id="resume-sec-experience" className="bkm-rv-sec">
                <div className="bkm-rv-sechead">
                  <h3 className="bkm-mono">( 03 · Experience )</h3>
                  <span className="bkm-mono bkm-rv-count">Client &amp; Full-Stack Delivery</span>
                </div>

                {RESUME_DATA.experience.map((exp) => {
                  const isMatch =
                    matchesFocus(exp.focuses) &&
                    matchesSkillTag(exp.tags, [exp.role, exp.organization, ...exp.bullets]) &&
                    matchesText([exp.role, exp.organization, ...exp.bullets, ...exp.tags])
                  return (
                    <article
                      key={exp.role}
                      className="bkm-rv-card"
                      data-dim={hasActiveFilter && !isMatch ? "" : undefined}
                      data-match={hasActiveFilter && isMatch ? "" : undefined}
                    >
                      <div className="bkm-rv-rowhead">
                        <div>
                          <h4>{exp.role}</h4>
                          <p className="bkm-rv-org">{exp.organization}</p>
                        </div>
                        <div className="bkm-rv-meta">
                          <span className="bkm-mono">{exp.period}</span>
                          <span>{exp.location}</span>
                        </div>
                      </div>
                      <ul className="bkm-rv-bullets">
                        {exp.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                      <div className="bkm-rv-tags">
                        {exp.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            className="bkm-rv-tag"
                            data-selected={activeSkillNorm === normalize(tag) ? "" : undefined}
                            onClick={() => toggleSkill(tag)}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </article>
                  )
                })}
              </section>

              {/* 04 · Projects */}
              <section id="resume-sec-projects" className="bkm-rv-sec">
                <div className="bkm-rv-sechead">
                  <h3 className="bkm-mono">( 04 · Projects )</h3>
                  <span className="bkm-mono bkm-rv-count">
                    {stats.projectMatches} / {RESUME_DATA.projects.length} matching
                  </span>
                </div>

                <div className="bkm-rv-projects">
                  {RESUME_DATA.projects.map((proj) => {
                    const isMatch =
                      matchesFocus(proj.focuses) &&
                      matchesSkillTag(proj.tags, [proj.name, proj.subtitle, ...proj.bullets]) &&
                      matchesText([proj.name, proj.subtitle, proj.typeLabel, ...proj.bullets, ...proj.tags])
                    const isExpanded = expandedProject === proj.name
                    return (
                      <article
                        key={proj.name}
                        className="bkm-rv-card bkm-rv-project"
                        data-dim={hasActiveFilter && !isMatch ? "" : undefined}
                        data-match={hasActiveFilter && isMatch ? "" : undefined}
                      >
                        <div className="bkm-rv-rowhead">
                          <div>
                            <div className="bkm-rv-projtitle">
                              <h4>{proj.name}</h4>
                              <span className="bkm-rv-badge">{proj.typeLabel}</span>
                            </div>
                            <p className="bkm-rv-org">{proj.subtitle}</p>
                          </div>
                          <div className="bkm-rv-projlinks">
                            <button
                              type="button"
                              className="bkm-rv-inlinebtn"
                              aria-expanded={isExpanded}
                              onClick={() => setExpandedProject(isExpanded ? null : proj.name)}
                            >
                              {isExpanded ? "Hide notes −" : "Design notes +"}
                            </button>
                            <a
                              href={proj.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bkm-rv-ghlink"
                            >
                              GitHub ↗
                            </a>
                          </div>
                        </div>

                        <ul className="bkm-rv-bullets">
                          {proj.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>

                        {isExpanded && (
                          <div className="bkm-rv-drawer">
                            <p>
                              <strong>Core challenge:</strong> {proj.challenge}
                            </p>
                            {proj.note && (
                              <p>
                                <strong>Build note:</strong> {proj.note}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="bkm-rv-tags">
                          {proj.tags.map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              className="bkm-rv-tag"
                              data-selected={activeSkillNorm === normalize(tag) ? "" : undefined}
                              onClick={() => toggleSkill(tag)}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>

              {/* 05 · Skills Matrix */}
              <section id="resume-sec-skills" className="bkm-rv-sec">
                <div className="bkm-rv-sechead">
                  <h3 className="bkm-mono">( 05 · Skills Matrix )</h3>
                  <span className="bkm-mono bkm-rv-count">Click any skill to trace projects</span>
                </div>

                <div className="bkm-rv-skillgroups">
                  {RESUME_DATA.skills.map((group) => (
                    <div key={group.category} className="bkm-rv-skillgroup">
                      <h4>{group.category}</h4>
                      <div className="bkm-rv-tags">
                        {group.items.map((item) => {
                          const isMatch =
                            matchesFocus(item.focuses) &&
                            (!activeSkillNorm || normalize(item.name) === activeSkillNorm) &&
                            matchesText([group.category, item.name])
                          const isSelected = activeSkillNorm === normalize(item.name)
                          return (
                            <button
                              key={`${group.category}-${item.name}`}
                              type="button"
                              className="bkm-rv-tag bkm-rv-skillpill"
                              data-selected={isSelected ? "" : undefined}
                              data-dim={hasActiveFilter && !isMatch ? "" : undefined}
                              data-match={hasActiveFilter && isMatch && !isSelected ? "" : undefined}
                              onClick={() => toggleSkill(item.name)}
                            >
                              {item.name}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 06 · Certifications */}
              <section id="resume-sec-certs" className="bkm-rv-sec">
                <div className="bkm-rv-sechead">
                  <h3 className="bkm-mono">( 06 · Certifications )</h3>
                  <span className="bkm-mono bkm-rv-count">
                    {stats.certMatches} / {RESUME_DATA.certifications.length} credentials
                  </span>
                </div>

                <div className="bkm-rv-certgrid">
                  {RESUME_DATA.certifications.map((cert) => {
                    const isMatch =
                      matchesFocus(cert.focuses) && matchesText([cert.title, cert.issuer, cert.issued])
                    return (
                      <article
                        key={cert.title}
                        className="bkm-rv-certcard"
                        data-dim={hasActiveFilter && !isMatch ? "" : undefined}
                        data-match={hasActiveFilter && isMatch ? "" : undefined}
                      >
                        <div className="bkm-rv-certtop">
                          <span className="bkm-mono bkm-rv-issuer">{cert.issuer}</span>
                          {cert.issued && <span className="bkm-mono bkm-rv-date">{cert.issued}</span>}
                        </div>
                        <h4>{cert.title}</h4>
                        {cert.expires && <p className="bkm-mono bkm-rv-exp">Valid through {cert.expires}</p>}
                      </article>
                    )
                  })}
                </div>
              </section>

              {/* 07 · Interests & Hobbies */}
              <section id="resume-sec-interests" className="bkm-rv-sec bkm-rv-sec-last">
                <div className="bkm-rv-sechead">
                  <h3 className="bkm-mono">( 07 · Interests &amp; Hobbies )</h3>
                </div>
                <div className="bkm-rv-interests">
                  {RESUME_DATA.interests.map((interest) =>
                    interest === "Gaming" && onOpenBeyondCode ? (
                      <button
                        key={interest}
                        type="button"
                        className="bkm-rv-interest bkm-rv-interest-egg"
                        onClick={onOpenBeyondCode}
                        aria-label={interest}
                      >
                        {interest}
                      </button>
                    ) : (
                      <span key={interest} className="bkm-rv-interest">
                        {interest}
                      </span>
                    ),
                  )}
                </div>
              </section>
            </article>
          </main>
        </div>
      )}
    </div>
  )
}
