import { THEMES, stripMarks } from "./bunkum-engine"
import { sanitizeEmail, sanitizeInputText } from "./security"
import type { PortfolioFact, PortfolioTool, WallItem } from "../types/portfolio"

const BOX_KEYS = ["box0", "box1", "box2", "box3", "box4", "box5"] as const

export function buildRootVars(
  themeIndex: number,
  wallItems: WallItem[],
  cartonArt: readonly string[],
): Record<string, string> {
  const th = THEMES[themeIndex] ?? THEMES[0]
  const vars: Record<string, string> = {
    "--blue": th.bg,
    "--butter": th.fg,
    "--deep": th.deep,
    "--pill-bg": th.pillBg,
    "--pill-fg": th.pillFg,
  }
  BOX_KEYS.forEach((k, i) => {
    vars["--bk-" + k] = `url("${cartonArt[i]}")`
  })
  for (const w of wallItems) {
    vars["--bk-" + w.key] = `url("${w.src}")`
  }
  return vars
}

export function buildAboutParagraphs(bio: string, skillsIntro: string, facts: PortfolioFact[]): string[] {
  return [
    bio ? stripMarks(bio) : "I’m Chetan Venugopala, a Computer Science student at CMR University in Bengaluru.",
    skillsIntro || "I enjoy building across software, AI, data analytics and connected hardware prototypes.",
    facts.length ? facts.map((x) => x.text).join(" · ") + "." : "Always learning, building, and exploring.",
  ]
}

export function buildStackItems(tools: PortfolioTool[], skills: string[]): { name: string; note?: string }[] {
  if (!tools.length) {
    return skills.slice(0, 7).map((sk) => ({ name: sk, note: undefined }))
  }
  return [
    ...tools.map((t) => ({ name: t.name, note: t.note })),
    {
      name: "Focus areas",
      note: skills
        .filter((sk) => !tools.some((t) => t.name.toLowerCase() === sk.toLowerCase()))
        .slice(0, 5)
        .join(" · "),
    },
  ]
}

export function buildSafeMailto(recipientEmail: string, data: FormData): string | null {
  const safeRecipient = sanitizeEmail(recipientEmail)
  if (!safeRecipient) return null

  const subject = sanitizeInputText(data.get("subject"), 120) || "Portfolio contact"
  const senderName = sanitizeInputText(data.get("name"), 80)
  const senderEmail = sanitizeInputText(data.get("contactEmail"), 120)
  const bodyText = sanitizeInputText(data.get("message"), 2000)

  const message = [`Name: ${senderName}`, `Email: ${senderEmail}`, "", bodyText].join("\n")
  return `mailto:${safeRecipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`
}
