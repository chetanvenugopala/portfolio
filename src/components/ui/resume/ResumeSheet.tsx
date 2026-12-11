import type { CSSProperties } from "react"
import { RESUME_DATA, type ResumeFocus } from "../../../data/resume"
import { SAFE_EXTERNAL_REL, sanitizeHref } from "../../../lib/security"
import { matchesFocusFilter, matchesSkillTag, matchesText, normalizeQuery } from "./resume-utils"

type ResumeSheetProps = {
  zoom: number
  focus: ResumeFocus
  queryNorm: string
  activeSkillNorm: string
  hasActiveFilter: boolean
  copiedKey: string | null
  expandedProject: string | null
  showEarlierEdu: boolean
  stats: { projectMatches: number; skillMatches: number; certMatches: number }
  onToggleSkill: (skillName: string) => void
  onToggleProject: (projectName: string) => void
  onToggleEarlierEdu: () => void
  onCopyText: (key: string, text: string, label: string) => void
  onOpenBeyondCode?: () => void
}

export default function ResumeSheet({
  zoom,
  focus,
  queryNorm,
  activeSkillNorm,
  hasActiveFilter,
  copiedKey,
  expandedProject,
  showEarlierEdu,
  stats,
  onToggleSkill,
  onToggleProject,
  onToggleEarlierEdu,
  onCopyText,
  onOpenBeyondCode,
}: ResumeSheetProps) {
  const visibleEducation = showEarlierEdu ? RESUME_DATA.education : RESUME_DATA.education.filter((e) => e.isPrimary)
  const earlierCount = RESUME_DATA.education.length - 1

  return (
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
          {RESUME_DATA.contacts.map((c) => {
            const safeHref = sanitizeHref(c.href, { allowMailto: true, allowTel: true })
            const isExternal = Boolean(safeHref && safeHref.startsWith("http"))
            return (
              <div key={c.label} className="bkm-rv-chip">
                {safeHref ? (
                  <a
                    href={safeHref}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? SAFE_EXTERNAL_REL : undefined}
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
                    onClick={() => onCopyText(c.label, c.copyValue!, c.label.toLowerCase())}
                  >
                    {copiedKey === c.label ? "✓" : "⧉"}
                  </button>
                )}
              </div>
            )
          })}
        </div>

        <p className="bkm-rv-summary">{RESUME_DATA.summary}</p>
      </section>

      {/* 02 · Education */}
      <section id="resume-sec-education" className="bkm-rv-sec">
        <div className="bkm-rv-sechead">
          <h3 className="bkm-mono">( 02 · Education )</h3>
          {earlierCount > 0 && (
            <button type="button" className="bkm-rv-inlinebtn" onClick={onToggleEarlierEdu}>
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
            matchesFocusFilter(exp.focuses, focus) &&
            matchesSkillTag(exp.tags, [exp.role, exp.organization, ...exp.bullets], activeSkillNorm) &&
            matchesText([exp.role, exp.organization, ...exp.bullets, ...exp.tags], queryNorm)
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
                    data-selected={activeSkillNorm === normalizeQuery(tag) ? "" : undefined}
                    onClick={() => onToggleSkill(tag)}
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
              matchesFocusFilter(proj.focuses, focus) &&
              matchesSkillTag(proj.tags, [proj.name, proj.subtitle, ...proj.bullets], activeSkillNorm) &&
              matchesText([proj.name, proj.subtitle, proj.typeLabel, ...proj.bullets, ...proj.tags], queryNorm)
            const isExpanded = expandedProject === proj.name
            const safeGithub = sanitizeHref(proj.githubUrl)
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
                      onClick={() => onToggleProject(proj.name)}
                    >
                      {isExpanded ? "Hide notes −" : "Design notes +"}
                    </button>
                    {safeGithub && (
                      <a href={safeGithub} target="_blank" rel={SAFE_EXTERNAL_REL} className="bkm-rv-ghlink">
                        GitHub ↗
                      </a>
                    )}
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
                      data-selected={activeSkillNorm === normalizeQuery(tag) ? "" : undefined}
                      onClick={() => onToggleSkill(tag)}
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
                    matchesFocusFilter(item.focuses, focus) &&
                    (!activeSkillNorm || normalizeQuery(item.name) === activeSkillNorm) &&
                    matchesText([group.category, item.name], queryNorm)
                  const isSelected = activeSkillNorm === normalizeQuery(item.name)
                  return (
                    <button
                      key={`${group.category}-${item.name}`}
                      type="button"
                      className="bkm-rv-tag bkm-rv-skillpill"
                      data-selected={isSelected ? "" : undefined}
                      data-dim={hasActiveFilter && !isMatch ? "" : undefined}
                      data-match={hasActiveFilter && isMatch && !isSelected ? "" : undefined}
                      onClick={() => onToggleSkill(item.name)}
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
              matchesFocusFilter(cert.focuses, focus) && matchesText([cert.title, cert.issuer, cert.issued], queryNorm)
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
  )
}
