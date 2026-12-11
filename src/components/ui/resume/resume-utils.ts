import { RESUME_DATA, type ResumeFocus } from "../../../data/resume"

export type ResumeViewMode = "interactive" | "pdf"
export type ResumeSheetTone = "paper" | "ink"

export const RESUME_SECTIONS = [
  { id: "resume-sec-overview", code: "01", label: "Overview" },
  { id: "resume-sec-education", code: "02", label: "Education" },
  { id: "resume-sec-experience", code: "03", label: "Experience" },
  { id: "resume-sec-projects", code: "04", label: "Projects" },
  { id: "resume-sec-skills", code: "05", label: "Skills" },
  { id: "resume-sec-certs", code: "06", label: "Certifications" },
  { id: "resume-sec-interests", code: "07", label: "Hobbies & Interests" },
] as const

export const normalizeQuery = (value: string) => value.trim().toLowerCase()

export function matchesText(parts: (string | undefined)[], queryNorm: string): boolean {
  if (!queryNorm) return true
  return parts.some((p) => (p ? normalizeQuery(p).includes(queryNorm) : false))
}

export function matchesSkillTag(tags: string[], extraText: string[], activeSkillNorm: string): boolean {
  if (!activeSkillNorm) return true
  return (
    tags.some((t) => normalizeQuery(t) === activeSkillNorm || normalizeQuery(t).includes(activeSkillNorm)) ||
    extraText.some((txt) => normalizeQuery(txt).includes(activeSkillNorm))
  )
}

export function matchesFocusFilter(focuses: Exclude<ResumeFocus, "all">[], activeFocus: ResumeFocus): boolean {
  if (activeFocus === "all") return true
  return focuses.includes(activeFocus)
}

export function buildPlainTextResume(): string {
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
