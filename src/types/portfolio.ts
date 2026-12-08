import type { CSSProperties } from "react"

export type PortfolioScreen = "cover" | "feed" | "detail" | "stats"

export type PortfolioDoodle =
  | "guitar"
  | "dumbbell"
  | "music"
  | "plane"
  | "coffee"
  | "camera"
  | "plant"
  | "book"
  | "headphones"
  | "globe"
  | "cat"
  | "pencil"
  | "mountain"
  | "heart"

export type PortfolioProject = {
  name: string
  tagline?: string
  kind?: string
  year?: string
  summary: string
  challenge?: string
  note?: string
  stats?: { value: number; decimals?: number; suffix?: string; label: string }[]
  images: string[]
  screens?: PortfolioScreen[]
  accent?: string
  tone?: "paper" | "night"
  tag?: string
  href?: string
}

export type PortfolioTool = { name: string; mark: string; bg: string; fg: string; note?: string }
export type PortfolioEducation = { title: string; place?: string; period?: string; circled?: boolean }
export type PortfolioExperience = { title: string; company?: string; period?: string; description: string }
export type PortfolioCertification = { title: string; issuer?: string; issued?: string; expires?: string }
export type PortfolioLanguage = { name: string; level: string; value: number }
export type PortfolioFact = { doodle: PortfolioDoodle; text: string }
export type PortfolioLink = { label: string; href: string }

export type PortfolioSection =
  | "cover"
  | "hello"
  | "education"
  | "certifications"
  | "skills"
  | "projects"
  | "cases"
  | "facts"
  | "thanks"
  | "contact"

export type PortfolioTemplateProps = {
  name?: string
  role?: string
  year?: string
  location?: string
  title?: string
  docLabel?: string
  portrait?: string
  traits?: string[]
  greeting?: string
  bio?: string
  educationIntro?: string
  education?: PortfolioEducation[]
  experience?: PortfolioExperience[]
  certifications?: PortfolioCertification[]
  cvUrl?: string | null
  cvNote?: string
  languages?: PortfolioLanguage[]
  tools?: PortfolioTool[]
  toolNote?: string
  skillsIntro?: string
  skills?: string[]
  books?: { title: string; color: string }[]
  booksNote?: string
  projectsNote?: string
  projects?: PortfolioProject[]
  facts?: PortfolioFact[]
  factsNote?: string
  thanks?: string
  email?: string
  links?: PortfolioLink[]
  letter?: string
  signature?: string
  sections?: PortfolioSection[]
  colors?: { paper?: string; night?: string; ink?: string; pen?: string }
  fonts?: { href?: string | null; display?: string; hand?: string; body?: string }
  inkTrail?: boolean
  height?: string
  className?: string
  style?: CSSProperties
}

export type WallItem = {
  key: string
  title: string
  subtitle: string
  src: string
  summary?: string
  href?: string
  ctaLabel?: string
}

export type LightboxItem = {
  title: string
  subtitle: string
  src: string
  summary?: string
  href?: string
  ctaLabel?: string
}

export type IndexRowItem = {
  name: string
  meta: string
  year: string
  lbIndex: number
}

export type El = HTMLElement | SVGElement
