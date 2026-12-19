import { CARD_ART, PROJECT_ART, certCardUri, svgUri } from "../components/ui/bunkum-art"
import { stripMarks } from "./bunkum-engine"
import { escapeXml, sanitizeHref } from "./security"
import type {
  IndexRowItem,
  LightboxItem,
  PortfolioCertification,
  PortfolioLink,
  PortfolioProject,
  WallItem,
} from "../types/portfolio"

const TOOLKIT_DEFS: readonly [string, string, string, string][] = [
  ["Codex", "OpenAI · AI coding agent", "CX", "#111827"],
  ["Claude", "Anthropic · AI assistant", "CL", "#c66b45"],
  ["Claude Code", "Anthropic · Coding assistant", "CC", "#a34f34"],
  ["Vercel", "Deployment · Web platform", "V", "#171717"],
  ["GitHub", "Code hosting · Collaboration", "GH", "#24292f"],
  ["Gemini", "Google · AI assistant", "G", "#527cf5"],
]

const toolkitCardUri = (tool: string, category: string, mark: string, color: string) => {
  const safeTool = escapeXml(tool)
  const safeCategory = escapeXml(category.split(" · ")[0])
  const safeMark = escapeXml(mark)
  const safeColor = escapeXml(color)
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${safeColor}"/><stop offset="1" stop-color="#101014"/></linearGradient></defs>
    <rect width="360" height="360" fill="url(#g)"/>
    <circle cx="180" cy="180" r="126" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="4"/>
    <text x="180" y="96" text-anchor="middle" fill="#fff" opacity=".72" font-family="ui-monospace,monospace" font-size="13" letter-spacing="3">TOOLKIT · 2026</text>
    <text x="180" y="176" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="${tool.length > 9 ? 30 : 38}" font-weight="800">${safeTool}</text>
    <rect x="148" y="204" width="64" height="54" rx="16" fill="#fff" opacity=".18"/>
    <text x="180" y="239" text-anchor="middle" fill="#fff" font-family="ui-monospace,monospace" font-size="22" font-weight="800">${safeMark}</text>
    <text x="180" y="286" text-anchor="middle" fill="#fff" opacity=".78" font-family="ui-monospace,monospace" font-size="12">${safeCategory}</text>
  </svg>`)
}

const connectCardUri = (label: string, mark: string, color: string) => {
  const safeLabel = escapeXml(label)
  const safeMark = escapeXml(mark)
  const safeColor = escapeXml(color)
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <rect width="360" height="360" fill="${safeColor}"/>
    <circle cx="180" cy="180" r="126" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="4"/>
    <text x="180" y="96" text-anchor="middle" fill="#fff" opacity=".74" font-family="ui-monospace,monospace" font-size="13" letter-spacing="3">CONNECT · 2026</text>
    <text x="180" y="178" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="38" font-weight="800">${safeLabel}</text>
    <rect x="148" y="206" width="64" height="54" rx="16" fill="#fff" opacity=".2"/>
    <text x="180" y="241" text-anchor="middle" fill="#fff" font-family="ui-monospace,monospace" font-size="22" font-weight="800">${safeMark}</text>
  </svg>`)
}

export function buildWallItems(projects: PortfolioProject[], links: PortfolioLink[]): WallItem[] {
  const items: WallItem[] = []
  const frameLabels = ["Overview", "Interface", "Architecture"]

  for (const p of projects) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]/g, "")
    const customFrames = PROJECT_ART[slug]
    const imgs = customFrames && customFrames.length ? customFrames : p.images.length ? p.images : [CARD_ART.java]
    imgs.slice(0, 3).forEach((src, i) => {
      items.push({
        key: "p_" + slug + "_" + i,
        title: p.name + " · " + (frameLabels[i] || "View " + (i + 1)),
        subtitle: [p.kind, p.year].filter(Boolean).join(" · "),
        src,
        summary: stripMarks(p.summary),
        href: sanitizeHref(p.href),
        ctaLabel: "View on GitHub ↗",
      })
    })
  }

  const stackCards: WallItem[] = [
    { key: "c_java", title: "Java & Algorithms", subtitle: "NPTEL · Core DSA", src: CARD_ART.java, summary: "Data Structures, OOP and algorithmic problem solving in Java." },
    { key: "c_firebase", title: "Firebase & Cloud Sync", subtitle: "Classmark · PaceFuel", src: CARD_ART.firebase, summary: "Authentication, Firestore persistence and multi-device sync." },
    { key: "c_gemini", title: "Gemini AI Integration", subtitle: "PaceFuel · Classmark", src: CARD_ART.gemini, summary: "AI wellness coaching, meal analysis and timetable parsing." },
    { key: "c_arduino", title: "Arduino & IoT Sensors", subtitle: "ClassVitals · C++", src: CARD_ART.arduino, summary: "RFID occupancy gating and live environmental monitoring." },
    { key: "c_claude", title: "Claude Academy", subtitle: "Anthropic · Nov 2026", src: CARD_ART.claude, summary: "Claude 101 & AI Capabilities and Limitations." },
    { key: "c_saylor", title: "Computer Architecture & SWE", subtitle: "Saylor University · Jun 2026", src: CARD_ART.saylor, summary: "Foundations in computer architecture and software engineering." },
  ]

  const toolkitCards: WallItem[] = TOOLKIT_DEFS.map(([tool, category, mark, color]) => ({
    key: "tool_" + tool.toLowerCase().replace(/[^a-z0-9]/g, ""),
    title: tool,
    subtitle: category,
    src: toolkitCardUri(tool, category, mark, color),
    summary: `${tool} is part of the AI and developer-tools landscape I’m exploring alongside my project work.`,
  }))

  const linkCards: WallItem[] = links.map((link, index) => {
    const label = link.label || "Social link"
    const mark = label.slice(0, 2).toUpperCase()
    const color = label.toLowerCase().includes("linkedin")
      ? "#0a66c2"
      : label.toLowerCase().includes("reddit")
        ? "#ff4500"
        : "#24292f"
    return {
      key: "social_" + index + "_" + label.toLowerCase().replace(/[^a-z0-9]/g, ""),
      title: label,
      subtitle: "Connect · Social profile",
      src: connectCardUri(label, mark, color),
      summary: `Connect with Chetan on ${label}.`,
      href: sanitizeHref(link.href),
      ctaLabel: `Visit ${label} ↗`,
    }
  })

  return [...items, ...stackCards, ...toolkitCards, ...linkCards]
}

export function buildProjectRows(projects: PortfolioProject[], wallLength: number, fallbackYear: string): IndexRowItem[] {
  const indexProjects = projects.filter((p) => !["ClassVitals", "RailBook"].includes(p.name))
  return indexProjects.map((p, i) => ({
    name: p.name,
    meta: p.kind || p.tag || "Project",
    year: p.year || fallbackYear,
    lbIndex: i * 3 < wallLength ? i * 3 : 0,
  }))
}

export function buildCertRows(certifications: PortfolioCertification[], wallLength: number): IndexRowItem[] {
  return certifications.map((c, i) => ({
    name: c.title,
    meta: c.issuer || "Certification",
    year: c.issued || "Coursework",
    lbIndex: wallLength + i,
  }))
}

export function buildLightboxItems(wallItems: WallItem[], certifications: PortfolioCertification[]): LightboxItem[] {
  const wall: LightboxItem[] = wallItems.map((w) => ({
    title: w.title,
    subtitle: w.subtitle,
    src: w.src,
    summary: w.summary,
    href: w.href,
    ctaLabel: w.ctaLabel,
  }))
  const certs: LightboxItem[] = certifications.map((c, i) => ({
    title: c.title,
    subtitle: [c.issuer, c.issued ? "Issued " + c.issued : "", c.expires ? "Expires " + c.expires : ""].filter(Boolean).join(" · "),
    src: certCardUri(c, i),
    summary: c.issuer ? `Completed ${c.title} through ${c.issuer}.` : undefined,
  }))
  return [...wall, ...certs]
}
