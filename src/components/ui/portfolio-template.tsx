import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"
import { CARD_ART, CARTON_ART, FONTS, STICKERS } from "./bunkum-assets"

/* ------------------------------------------------------------------ types */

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

type Action = { label?: string; href?: string; onClick?: () => void }
type WallItem = {
  key: string
  title: string
  subtitle: string
  src: string
  summary?: string
  href?: string
}
type LightboxItem = {
  title: string
  subtitle: string
  src: string
  summary?: string
  href?: string
}

// #region story
// Pure: geometry, easing and scroll beats.

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const smooth = (x: number) => {
  x = clamp01(x)
  return x * x * x * (x * (x * 6 - 15) + 10)
}
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const span = (p: number, w: readonly [number, number]) => clamp01((p - w[0]) / (w[1] - w[0]))
export const approach = (cur: number, target: number, dt: number, tau: number) =>
  target + (cur - target) * Math.exp(-Math.max(0, dt) / tau)
export const progressFrom = (top: number, length: number, stage: number) => {
  const travel = length - stage
  if (!(travel > 0)) return 0
  return clamp01((0 - top) / travel)
}
export const stageTopAt = (trackTop: number, length: number, stage: number) =>
  trackTop > 0 ? trackTop : Math.min(0, trackTop + length - stage)

/** Track lengths, in stage heights. */
export const TRACK = { hero: 2, archive: 3.4 } as const

// ---- the wordmark: a grid of flat letters whose stems lengthen under the pointer
export const WORD = ["C", "H", "E", "T", "A", "N"] as const
export const T = 30
export const CELLS = [96, 96, 96, 96, 96, 96] as const
export const GAP = 3
export const PAD = 0
export const VB_W = PAD * 2 + CELLS.reduce((a, b) => a + b, 0) + GAP * (CELLS.length - 1)
export const cellX = (i: number) => PAD + CELLS.slice(0, i).reduce((a, b) => a + b, 0) + GAP * i
export const cellMid = (i: number) => cellX(i) + CELLS[i] / 2
export const STRETCH = 1.89
export const NEAR = 0.139
export const FAR = 0.462
export const TAU_LETTER = 105
export const baseFor = (H: number, scale: number) => (scale > 0 ? Math.max(Math.round((0.43 * H) / scale), 120) : 260)
export const vbH = (base: number) => Math.ceil(base * STRETCH + 4)
export const pullAt = (d: number, W: number) => (W > 0 ? clamp01((FAR * W - Math.abs(d)) / ((FAR - NEAR) * W)) : 0)

const f = (n: number) => (Math.round(n * 10) / 10).toString()

/**
 * Geometric outline glyphs whose vertical stems lengthen toward `h` while bowls, crossbars
 * and tops remain pinned to `base` height so every stretched letter still reads as itself.
 */
export function glyph(ch: string, ox: number, w: number, h: number, base: number) {
  h = Math.max(h, base)
  const a = ox + T / 2
  const b = ox + w - T / 2
  const top = T / 2
  const bot = h - T / 2
  const bb = base - T / 2
  const r = (b - a) / 2
  switch (ch) {
    case "C": {
      const tip = Math.min(12, Math.max(0, (bb - top - 2 * r) * 0.2))
      return (
        "M" + f(b) + " " + f(top + r + tip) +
        "V" + f(top + r) +
        "A" + f(r) + " " + f(r) + " 0 0 0 " + f(a) + " " + f(top + r) +
        "V" + f(bot - r) +
        "A" + f(r) + " " + f(r) + " 0 0 0 " + f(b) + " " + f(bot - r) +
        "V" + f(bot - r - tip)
      )
    }
    case "H": {
      const m = top + (bb - top) * 0.48
      return "M" + f(a) + " 0V" + f(h) + "M" + f(b) + " 0V" + f(h) + "M" + f(a) + " " + f(m) + "H" + f(b)
    }
    case "E": {
      const m = top + (bb - top) * 0.48
      return (
        "M" + f(a) + " 0V" + f(h) +
        "M" + f(a) + " " + f(top) + "H" + f(ox + w) +
        "M" + f(a) + " " + f(m) + "H" + f(ox + w - 10) +
        "M" + f(a) + " " + f(bot) + "H" + f(ox + w)
      )
    }
    case "T":
      return "M" + f(ox) + " " + f(top) + "H" + f(ox + w) + "M" + f((a + b) / 2) + " 0V" + f(h)
    case "A": {
      const m = top + (bb - top) * 0.56
      return (
        "M" + f(a) + " " + f(h) +
        "V" + f(top + r) +
        "A" + f(r) + " " + f(r) + " 0 0 1 " + f(b) + " " + f(top + r) +
        "V" + f(h) +
        "M" + f(a) + " " + f(m) + "H" + f(b)
      )
    }
    case "N":
      return "M" + f(a) + " " + f(h) + "V" + f(top) + "L" + f(b) + " " + f(bot) + "M" + f(b) + " " + f(h) + "V0M" + f(a) + " " + f(top) + "V0"
    case "B": {
      const m = top + (bb - top) * 0.44
      const bu = b - 7
      const ru = Math.min(r * 0.9, (m - top) / 2)
      const rl = Math.min(r, (bot - m) / 2)
      return (
        "M" + f(a) + " 0V" + f(h) +
        "M" + f(a) + " " + f(top) + "H" + f(bu - ru) + "A" + f(ru) + " " + f(ru) + " 0 0 1 " + f(bu) + " " + f(top + ru) + "V" + f(m - ru) + "A" + f(ru) + " " + f(ru) + " 0 0 1 " + f(bu - ru) + " " + f(m) + "H" + f(a) +
        "M" + f(a) + " " + f(m) + "H" + f(b - rl) + "A" + f(rl) + " " + f(rl) + " 0 0 1 " + f(b) + " " + f(m + rl) + "V" + f(bot - rl) + "A" + f(rl) + " " + f(rl) + " 0 0 1 " + f(b - rl) + " " + f(bot) + "H" + f(a)
      )
    }
    case "U":
      return "M" + f(a) + " 0V" + f(bot - r) + "A" + f(r) + " " + f(r) + " 0 0 0 " + f(b) + " " + f(bot - r) + "V0"
    case "K": {
      const j = top + (bb - top) * 0.5
      const over = b + 2 + ((b - 2 - a) * T) / j
      return "M" + f(a) + " 0V" + f(h) + "M" + f(over) + " " + f(-T) + "L" + f(a + 4) + " " + f(j) + "L" + f(b + 2) + " " + f(h)
    }
    case "M": {
      const v = top + (bb - top) * 0.56
      return "M" + f(a) + " " + f(h) + "V" + f(top) + "L" + f((a + b) / 2) + " " + f(v) + "L" + f(b) + " " + f(top) + "V" + f(h) + "M" + f(a) + " " + f(top) + "V0M" + f(b) + " " + f(top) + "V0"
    }
  }
  return ""
}

export function stretchTargets(px: number | null, centres: number[], W: number, base: number, out: number[]) {
  for (let i = 0; i < WORD.length; i++) out[i] = px === null ? base : base * (1 + (STRETCH - 1) * pullAt((centres[i] ?? 0) - px, W))
  return out
}

// ---- the carton: turns to look at the pointer, and idles round on its own
export const LOOK = 175
export const TAU_LOOK = 300
export const SPIN = 6
export const lookAt = (nx: number, ny: number) => ({
  rx: -LOOK * Math.max(-1, Math.min(1, ny)),
  ry: LOOK * Math.max(-1, Math.min(1, nx)),
})

/** Gerald (the gremlin riding the T): a gently damped pendulum, in radians. */
export function pendulum(a: number, w: number, dtMs: number): [number, number] {
  let t = Math.min(64, Math.max(0, dtMs)) / 1000
  while (t > 0) {
    const h = Math.min(t, 1 / 120)
    w += (-11 * Math.sin(a) - 1.4 * w) * h
    a += w * h
    t -= h
  }
  return [a, w]
}
export const LET_GO = 5
export const letsGo = (pokes: number) => pokes > 0 && pokes % LET_GO === 0

// ---- themes: the badge cycles them instantly
export const THEMES = [
  { name: "Cobalt", bg: "#2731e8", fg: "#ffe98a", deep: "#0d137a" },
  { name: "Tomato", bg: "#ff4a2e", fg: "#6e0d05", deep: "#3d0702" },
  { name: "Night", bg: "#0c0c10", fg: "#f6f1e3", deep: "#000000" },
  { name: "Pistachio", bg: "#b9e27c", fg: "#1d3a12", deep: "#0f2208" },
] as const
export const nextTheme = (i: number) => (i + 1) % THEMES.length

// ---- the archive: a preview card that zooms out to an endless grid
export const GRID_AT = 0.06
export const pitchFor = (W: number) => (W < 640 ? W / 4.5 : W < 1000 ? W / 8 : W / 13.5)
export const wrap = (x: number, m: number) => (m > 0 ? ((x % m) + m) % m : 0)
export const cellKind = (c: number, r: number, n: number) => (((c * 7 + r * 11 + ((r & 1) ? 3 : 0)) % n) + n) % n
export const ROW = 1.75
export const gridPanAt = (p: number) => Math.max(0, p - GRID_AT) * 18
// #endregion

/* ------------------------------------------------------------- helpers */

const SHAPES = ["1/1", "3/4", "4/3", "1/1", "4/5", "5/4"]
const POOL_C = 16
const POOL_R = 10
const BOX_KEYS = ["box0", "box1", "box2", "box3", "box4", "box5"] as const

const stripMarks = (s: string) => s.replace(/\*([^*]+)\*/g, "$1").replace(/\[([^\]]+)\]/g, "$1")

const makeCertCardUri = (cert: PortfolioCertification, idx: number) => {
  const palettes = [
    ["#ffe98a", "#0c0c10", "#2731e8"],
    ["#b9e27c", "#0c0c10", "#1d3a12"],
    ["#ff4a2e", "#ffe98a", "#0c0c10"],
    ["#2731e8", "#ffe98a", "#0d137a"],
    ["#f6f1e3", "#0c0c10", "#ff4a2e"],
    ["#0c0c10", "#f6f1e3", "#b9e27c"],
  ]
  const [bg, fg, accent] = palettes[idx % palettes.length]
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  const words = cert.title.split(/\s+/)
  const lines: string[] = []
  let cur = ""
  for (const w of words) {
    if ((cur + " " + w).trim().length > 18 && cur) {
      lines.push(cur)
      cur = w
    } else {
      cur = (cur + " " + w).trim()
    }
  }
  if (cur) lines.push(cur)
  const shown = lines.slice(0, 3)
  const issuer = esc((cert.issuer || "Certification").toUpperCase())
  const dateLine = esc([cert.issued ? "ISSUED " + cert.issued : "", cert.expires ? "EXP " + cert.expires : ""].filter(Boolean).join(" · ") || "VERIFIED CREDENTIAL")
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <rect width="360" height="360" fill="${bg}"/>
    <rect x="18" y="18" width="324" height="324" rx="22" fill="none" stroke="${fg}" stroke-width="6"/>
    <rect x="36" y="42" width="288" height="40" rx="20" fill="${fg}"/>
    <text x="180" y="68" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="16" fill="${bg}">${issuer}</text>
    ${shown
      .map(
        (ln, i) =>
          `<text x="180" y="${152 + i * 38 - (shown.length - 1) * 14}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="28" fill="${fg}">${esc(ln)}</text>`,
      )
      .join("")}
    <circle cx="180" cy="252" r="14" fill="${accent}" stroke="${fg}" stroke-width="4"/>
    <text x="180" y="308" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="14" fill="${fg}">${dateLine}</text>
  </svg>`
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg).replace(/[()']/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())
}

/* ------------------------------------------------------------- styles */

const CSS =
  ".bkm-root{--blue:#2731e8;--deep:#0d137a;--butter:#ffe98a;--cream:#fff8dc;--ink:#0c0c10;--paper:#f6f1e3;position:relative;overflow:clip;background:var(--ink);color:var(--paper);font-family:BkmSans,'Inter Tight',ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased;isolation:isolate}" +
  ".dark .bkm-root{--ink:#08080b}" +
  ".bkm-root *{box-sizing:border-box}" +
  ".bkm-root svg,.bkm-root img{max-width:none}" +
  ".bkm-mono{font-family:BkmMono,'JetBrains Mono',ui-monospace,monospace;font-size:11px;line-height:1.35;letter-spacing:.06em;text-transform:uppercase}" +
  ".bkm-speck{background-color:var(--blue);background-image:radial-gradient(circle at 30% 40%,rgba(255,255,255,.14) 0 1.2px,transparent 1.8px),radial-gradient(circle at 70% 60%,rgba(0,0,0,.22) 0 1.6px,transparent 2.3px),radial-gradient(circle at 50% 50%,rgba(255,255,255,.08) 0 2.4px,transparent 3px);background-size:37px 41px,53px 47px,113px 97px}" +
  ".bkm-stars{background-color:var(--ink);background-image:radial-gradient(circle at 20% 30%,rgba(246,241,227,.42) 0 1px,transparent 1.6px),radial-gradient(circle at 80% 70%,rgba(246,241,227,.22) 0 1.3px,transparent 2px),radial-gradient(circle at 50% 50%,rgba(246,241,227,.12) 0 2px,transparent 2.6px);background-size:71px 83px,113px 97px,197px 181px}" +
  /* nav: pills in the letter colour, labels that roll up right-to-left with a springy settle */
  ".bkm-chrome{position:sticky;top:0;height:0;z-index:50}" +
  ".bkm-nav{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;padding:18px 18px 0;pointer-events:none}" +
  ".bkm-pill{position:relative;display:flex;align-items:center;height:48px;padding:0 14px 0 18px;border:0;border-radius:51px;background:var(--butter);color:var(--deep);font:inherit;font-size:17px;font-weight:700;letter-spacing:-.015em;text-decoration:none;cursor:pointer;pointer-events:auto;transition:transform .55s cubic-bezier(.2,1.6,.4,1)}" +
  ".bkm-pill[data-near]{transition:transform .1s linear}" +
  ".bkm-pill:focus-visible,.bkm-hit:focus-visible{outline:2px solid var(--butter);outline-offset:3px}" +
  ".bkm-brand{flex:2;justify-content:space-between;font-weight:800;letter-spacing:.01em}" +
  ".bkm-brand small{font-size:14px;font-weight:700;letter-spacing:-.02em}" +
  ".bkm-link{flex:1}" +
  ".bkm-roll{position:relative;display:inline-flex;overflow:hidden;line-height:1.16;padding-bottom:.04em}" +
  ".bkm-roll>span{display:inline-block;transition:transform .42s cubic-bezier(.3,1.75,.55,1);transition-delay:calc((var(--n) - 1 - var(--i)) * 30ms);text-shadow:0 1.16em 0 currentColor}" +
  "@media (hover:hover){.bkm-pill:hover .bkm-roll>span{transform:translateY(-1.16em)}}" +
  ".bkm-badge{flex:none;width:48px;padding:0;justify-content:center}" +
  ".bkm-badge svg{width:30px;height:30px;animation:bkm-turn 9s linear infinite}" +
  "@keyframes bkm-turn{to{transform:rotate(360deg)}}" +
  /* hero */
  ".bkm-track{position:relative}" +
  ".bkm-stage{position:sticky;top:0;overflow:hidden}" +
  ".bkm-word{position:absolute;left:18px;right:18px;top:clamp(76px,9.3vh,96px)}" +
  ".bkm-word svg{display:block;width:100%;height:auto;overflow:visible}" +
  ".bkm-word path{fill:none;stroke:var(--butter);stroke-linecap:butt;stroke-linejoin:miter;stroke-miterlimit:2}" +
  ".bkm-perch{transform-box:fill-box;transform-origin:50% 100%}" +
  ".bkm-perch[data-boing]{animation:bkm-boing .6s cubic-bezier(.3,1.8,.5,1)}" +
  "@keyframes bkm-boing{0%{transform:scale(1.25,.7)}45%{transform:scale(.85,1.2) translateY(-14px)}100%{transform:none}}" +
  ".bkm-hit{cursor:pointer;outline:none}" +
  ".bkm-sigfix{position:absolute;left:18px;bottom:16px;width:82px;height:auto;color:var(--butter)}" +
  ".bkm-sigfix path,.bkm-sig path{fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}" +
  ".bkm-copy{position:absolute;right:18px;bottom:18px;max-width:320px;text-align:right;font-size:14px;line-height:1.3;font-weight:700;color:var(--butter)}" +
  /* the carton */
  ".bkm-box{position:absolute;left:50%;top:48%;--s:clamp(110px,14.6vw,230px);width:var(--s);height:calc(var(--s) * 1.86);margin:calc(var(--s) * -.93) 0 0 calc(var(--s) * -.5);perspective:1100px;pointer-events:none;z-index:3}" +
  ".bkm-pose,.bkm-look,.bkm-spin,.bkm-body{position:absolute;inset:0;transform-style:preserve-3d}" +
  ".bkm-pose{transform:rotateX(14deg) rotateY(-8deg)}" +
  ".bkm-body{transform:rotateX(-30deg) rotateY(140deg)}" +
  ".bkm-face{position:absolute;left:50%;top:50%;background-color:#16161b;background-size:cover;background-position:center;outline:2px solid var(--ink);outline-offset:-1px;backface-visibility:hidden}" +
  ".bkm-fz{width:var(--s);height:calc(var(--s) * 1.86);margin:calc(var(--s) * -.93) 0 0 calc(var(--s) * -.5)}" +
  ".bkm-fx{width:calc(var(--s) * .62);height:calc(var(--s) * 1.86);margin:calc(var(--s) * -.93) 0 0 calc(var(--s) * -.31)}" +
  ".bkm-fy{width:var(--s);height:calc(var(--s) * .62);margin:calc(var(--s) * -.31) 0 0 calc(var(--s) * -.5)}" +
  ".bkm-f0{transform:translateZ(calc(var(--s) * .31))}" +
  ".bkm-f1{transform:rotateY(180deg) translateZ(calc(var(--s) * .31))}" +
  ".bkm-f2{transform:rotateY(90deg) translateZ(calc(var(--s) * .5))}" +
  ".bkm-f3{transform:rotateY(-90deg) translateZ(calc(var(--s) * .5))}" +
  ".bkm-f4{transform:rotateX(90deg) translateZ(calc(var(--s) * .93))}" +
  ".bkm-f5{transform:rotateX(-90deg) translateZ(calc(var(--s) * .93))}" +
  /* studio / about */
  ".bkm-panel{position:relative;z-index:4;padding:clamp(100px,14vh,140px) 18px clamp(80px,12vh,130px)}" +
  ".bkm-h2{margin:0 0 clamp(36px,6vh,64px);text-align:center;font-weight:800;font-size:clamp(40px,4.4vw,64px);line-height:1;letter-spacing:-.04em;color:var(--paper)}" +
  ".bkm-h2 sup{font-family:BkmMono,'JetBrains Mono',ui-monospace,monospace;font-size:11px;font-weight:500;letter-spacing:.06em;vertical-align:top;margin-left:.7em;color:var(--paper);opacity:.8}" +
  ".bkm-cols{display:grid;grid-template-columns:1.9fr 1fr 1fr 1fr;gap:clamp(20px,3vw,48px)}" +
  ".bkm-about p{margin:0 0 1.1em;max-width:44ch;font-size:15px;line-height:1.38;font-weight:700}" +
  ".bkm-col h3{margin:0 0 12px;font-weight:500;opacity:.8}" +
  ".bkm-col ul{margin:0;padding:0;list-style:none;font-size:15px;line-height:1.5;font-weight:700}" +
  ".bkm-col li+li{margin-top:2px}" +
  ".bkm-col small{display:block;font-size:12px;font-weight:500;opacity:.62;line-height:1.3;margin-bottom:4px}" +
  ".bkm-col a{color:inherit;text-decoration:none;background:linear-gradient(currentColor,currentColor) 0 100%/0 1.5px no-repeat;transition:background-size .4s}" +
  ".bkm-col a:hover{background-size:100% 1.5px}" +
  ".bkm-star{position:absolute;right:clamp(16px,6vw,90px);top:clamp(70px,10vh,110px);width:clamp(64px,7vw,110px);height:auto;transform:rotate(8deg)}" +
  /* index */
  ".bkm-index{position:relative;z-index:4;padding:clamp(60px,10vh,110px) 18px clamp(80px,14vh,160px)}" +
  ".bkm-thead,.bkm-row{display:grid;grid-template-columns:1.3fr 1fr 1fr 28px;align-items:center;gap:16px}" +
  ".bkm-thead{padding:0 14px 12px;font-size:15px;font-weight:800}" +
  ".bkm-row{position:relative;width:100%;min-height:42px;padding:6px 14px;border:0;border-radius:6px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}" +
  ".bkm-row::before{content:'';position:absolute;inset:0;border-radius:6px;background:var(--paper);opacity:0;transition:opacity .2s}" +
  "@media (hover:hover){.bkm-row:hover::before{opacity:.07}}" +
  ".bkm-row>span{position:relative;font-size:15px;font-weight:700;letter-spacing:-.01em}" +
  ".bkm-row .bkm-dim{opacity:.72}" +
  ".bkm-arrow{justify-self:end;opacity:.7}" +
  ".bkm-arrow svg{width:20px;height:20px;display:block}" +
  /* archive */
  ".bkm-arch{position:relative;z-index:4}" +
  ".bkm-grid{position:absolute;inset:0;transition:opacity .45s cubic-bezier(.2,.8,.2,1),transform .45s cubic-bezier(.2,.8,.2,1)}" +
  ".bkm-arch[data-mode=preview] .bkm-grid{opacity:0;transform:scale(1.35);pointer-events:none}" +
  ".bkm-cell{position:absolute;left:0;top:0;display:grid;place-items:center;padding:0;border:0;background:none;cursor:pointer;will-change:transform}" +
  ".bkm-cell i{display:block;width:62%;background-color:#16161b;background-size:cover;background-position:center;border-radius:3px;transition:transform .35s cubic-bezier(.2,1.5,.4,1)}" +
  "@media (hover:hover){.bkm-cell:hover i{transform:scale(1.18)}}" +
  ".bkm-cell:focus-visible{outline:2px solid var(--butter);outline-offset:-4px}" +
  ".bkm-pv{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transition:opacity .45s cubic-bezier(.2,.8,.2,1),transform .45s cubic-bezier(.2,.8,.2,1)}" +
  ".bkm-arch[data-mode=grid] .bkm-pv{opacity:0;transform:scale(.3);pointer-events:none}" +
  ".bkm-pvbig{position:relative;height:min(63%,82vw);aspect-ratio:3/4;border:0;padding:0;background-size:cover;background-position:center;background-color:#16161b;z-index:2;border-radius:4px}" +
  ".bkm-pvrow{position:absolute;left:0;right:0;top:50%;height:0}" +
  ".bkm-pvrow button{position:absolute;top:0;width:clamp(34px,3.6vw,56px);aspect-ratio:1;margin-top:clamp(-28px,-1.8vw,-17px);padding:0;border:0;border-radius:3px;background-size:cover;background-position:center;background-color:#16161b;cursor:pointer;transition:transform .3s cubic-bezier(.2,1.5,.4,1)}" +
  "@media (hover:hover){.bkm-pvrow button:hover{transform:scale(1.15)}}" +
  ".bkm-pvcap{position:absolute;left:50%;bottom:clamp(14px,4vh,40px);transform:translateX(-50%);display:flex;gap:14px;align-items:center;padding:8px 16px;border-radius:999px;background:var(--paper);color:var(--ink);white-space:nowrap}" +
  ".bkm-count{position:absolute;right:18px;bottom:18px;z-index:4;color:var(--paper)}" +
  ".bkm-archtitle{position:absolute;left:18px;bottom:16px;z-index:4;color:var(--paper);font-weight:800;font-size:15px;margin:0}" +
  /* footer */
  ".bkm-foot{position:relative;z-index:4;padding:clamp(80px,14vh,150px) 18px 22px;color:var(--butter)}" +
  ".bkm-big{margin:0;font-weight:800;font-size:clamp(54px,10.5vw,190px);line-height:.84;letter-spacing:-.06em;color:var(--butter)}" +
  ".bkm-sub{max-width:34ch;margin:clamp(22px,4vh,36px) 0 0;font-size:clamp(16px,1.4vw,21px);font-weight:700;line-height:1.3}" +
  ".bkm-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:clamp(26px,5vh,44px)}" +
  ".bkm-cta{height:56px;padding:0 24px;font-size:16px;gap:12px}" +
  ".bkm-cta.bkm-ghost{background:transparent;color:var(--butter);box-shadow:inset 0 0 0 2px var(--butter)}" +
  ".bkm-cta>span{display:inline-flex;align-items:center;gap:12px;transition:transform .55s cubic-bezier(.2,1.6,.4,1)}" +
  ".bkm-cta[data-near]>span{transition:transform .1s linear}" +
  ".bkm-cta svg{width:16px;height:16px}" +
  ".bkm-fan{position:absolute;right:clamp(24px,7vw,130px);top:clamp(90px,15vh,160px);width:clamp(190px,21vw,320px);aspect-ratio:1;padding:0;border:0;background:none;cursor:pointer}" +
  ".bkm-fan i{position:absolute;inset:0;border-radius:14px;border:3px solid var(--ink);background-color:#16161b;background-size:cover;background-position:center;box-shadow:7px 9px 0 var(--deep);transform:rotate(var(--r));transition:transform .7s cubic-bezier(.2,1.5,.4,1)}" +
  ".bkm-fan:hover i:nth-child(1),.bkm-fan:focus-visible i:nth-child(1){transform:translate(-46%,10%) rotate(-17deg)}" +
  ".bkm-fan:hover i:nth-child(2),.bkm-fan:focus-visible i:nth-child(2){transform:translate(46%,10%) rotate(15deg)}" +
  ".bkm-fan:hover i:nth-child(3),.bkm-fan:focus-visible i:nth-child(3){transform:translateY(-12%) rotate(-2deg)}" +
  ".bkm-fan img{position:absolute;right:-16%;bottom:-18%;width:34%;height:auto;transform:rotate(8deg);transition:transform .7s cubic-bezier(.2,1.5,.4,1);pointer-events:none}" +
  ".bkm-fan:hover img{transform:rotate(-4deg) translate(10%,-24%)}" +
  ".bkm-fan:focus-visible{outline:2px solid var(--butter);outline-offset:8px;border-radius:16px}" +
  ".bkm-strip{display:flex;gap:14px;margin:clamp(56px,10vh,110px) -18px 0;overflow:hidden;padding:8px 0}" +
  ".bkm-strip>div{display:flex;gap:14px;flex:none;animation:bkm-marq 46s linear infinite}" +
  ".bkm-strip i{flex:none;width:clamp(84px,9vw,128px);aspect-ratio:1;border-radius:50%;border:2px solid var(--ink);background-color:#16161b;background-size:cover;background-position:center;transform:rotate(var(--t))}" +
  "@keyframes bkm-marq{to{transform:translateX(calc(-100% - 14px))}}" +
  ".bkm-legal{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-top:clamp(40px,7vh,72px)}" +
  ".bkm-sig{width:clamp(90px,10vw,130px);height:auto;color:var(--butter)}" +
  ".bkm-top{background:none;border:0;padding:0;color:inherit;cursor:pointer;font:inherit}" +
  /* lightbox */
  ".bkm-lb{position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:24px;background:rgba(12,12,16,.86);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:bkm-fade .3s both}" +
  "@keyframes bkm-fade{from{opacity:0}}" +
  ".bkm-lb figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:14px;max-width:min(580px,90vw)}" +
  ".bkm-lb img{display:block;width:min(520px,82vw,54vh);height:auto;aspect-ratio:1;object-fit:cover;border-radius:6px;background:#16161b;animation:bkm-pop .5s cubic-bezier(.2,1.4,.4,1) both}" +
  "@keyframes bkm-pop{from{transform:scale(.6);opacity:0}}" +
  ".bkm-lbinfo{text-align:center;color:var(--paper);max-width:52ch}" +
  ".bkm-lbinfo p{margin:0 0 10px;font-size:14px;line-height:1.45;opacity:.88}" +
  ".bkm-lbext{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:var(--butter);color:var(--deep);font-weight:800;font-size:12px;text-decoration:none}" +
  ".bkm-lb figcaption{display:flex;gap:16px;align-items:center;color:var(--paper);flex-wrap:wrap;justify-content:center}" +
  ".bkm-lbbtn{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1.5px solid var(--paper);background:none;color:var(--paper);cursor:pointer;font:inherit;font-size:18px}" +
  ".bkm-lbbtn:focus-visible{outline:2px solid var(--butter);outline-offset:3px}" +
  /* toast + context label */
  ".bkm-toast{position:fixed;left:50%;bottom:24px;z-index:80;transform:translate(-50%,calc(100% + 48px));padding:12px 18px;border-radius:999px;background:var(--butter);color:var(--deep);font-weight:800;font-size:14px;transition:transform .5s cubic-bezier(.2,1.5,.4,1);pointer-events:none;white-space:nowrap}" +
  ".bkm-toast[data-on]{transform:translate(-50%,0)}" +
  ".bkm-cursor{display:none;position:fixed;left:0;top:0;z-index:90;pointer-events:none}" +
  ".bkm-clab{position:absolute;left:16px;top:16px;padding:6px 10px;border-radius:999px;background:var(--butter);color:var(--deep);white-space:nowrap;opacity:0;transform:scale(.5);transform-origin:0 0;transition:transform .3s cubic-bezier(.2,1.5,.4,1),opacity .15s}" +
  ".bkm-cursor[data-label] .bkm-clab{opacity:1;transform:none}" +
  "@media (hover:hover) and (pointer:fine){.bkm-cursor{display:block}}" +
  ".bkm-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  /* small screens */
  "@media (max-width:900px){.bkm-fan{display:none}.bkm-cols{grid-template-columns:1fr 1fr}.bkm-about{grid-column:1/-1}}" +
  "@media (max-width:640px){.bkm-nav{gap:5px;padding:10px 10px 0}.bkm-pill{height:38px;padding:0 10px 0 12px;font-size:14px}.bkm-brand small{display:none}.bkm-badge{width:38px}.bkm-badge svg{width:24px;height:24px}.bkm-word{left:10px;right:10px;top:62px}.bkm-copy{display:none}.bkm-cols{grid-template-columns:1fr}.bkm-thead,.bkm-row{grid-template-columns:1fr 90px 20px;padding:6px 6px}.bkm-thead>span:nth-child(2),.bkm-row>span:nth-child(2){display:none}.bkm-legal{flex-direction:column;align-items:flex-start}.bkm-star{display:none}}" +
  "@media (prefers-reduced-motion:reduce){.bkm-root *{animation:none!important;transition-duration:.01ms!important;transition-delay:0s!important}}"

/* ------------------------------------------------------------- helpers */

const roll = (text: string) => (
  <span className="bkm-roll" aria-hidden="true" style={{ "--n": text.length } as CSSProperties}>
    {text.split("").map((ch, i) => (
      <span key={i} style={{ "--i": i } as CSSProperties}>
        {ch === " " ? "\u00A0" : ch}
      </span>
    ))}
  </span>
)

const Arrow = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M2 10h15M12 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SIG_CHETAN =
  "M46 22c-16-6-32 10-32 28 0 14 12 20 26 12M52 14c-2 18-4 36-4 48 4-16 14-24 20-16 3 6 0 14 2 18M74 52c8-2 16-8 14-14-3-6-14-2-14 10 0 10 10 14 18 8M106 18c-2 16-2 32 0 44 2 4 8 4 12 0M96 34c8-2 18-3 24-2M138 42c-8-4-16 4-16 14 0 8 8 10 14 2 2-4 3-10 3-14 0 8 2 14 6 16M152 60c0-8 1-16 3-18 4 8 10 16 14 16 4-4 3-12 5-16 2 6 3 12 6 16M16 76c48-6 112-10 176-5"

const bg = (k: string) => ({ backgroundImage: "var(--bk-" + k + ")" }) as CSSProperties

type El = HTMLElement | SVGElement

export default function PortfolioTemplate({
  name = "Chetan Venugopala",
  role = "Computer Science Student · Developer",
  year = "2026",
  location = "Bengaluru, India",
  title = "Chetan",
  bio = "",
  education = [],
  certifications = [],
  tools = [],
  skillsIntro = "",
  skills = [],
  projects = [],
  facts = [],
  email = "chetanvenugopala5@gmail.com",
  links = [],
  letter = "",
  height = "100svh",
  className,
  style,
}: PortfolioTemplateProps) {
  const rootRef = useRef(null as HTMLDivElement | null)
  const probeRef = useRef(null as HTMLDivElement | null)
  const cursorRef = useRef(null as HTMLDivElement | null)
  const labelRef = useRef(null as HTMLSpanElement | null)
  const els = useRef({} as Record<string, El | null>)
  const reg = (k: string) => (el: El | null) => {
    els.current[k] = el
  }
  const clipId = "bkm-clip" + useId().replace(/[^a-zA-Z0-9]/g, "")
  const [base, setBase] = useState(260)
  const [lb, setLb] = useState<number>(-1)
  const [theme, setTheme] = useState(0)
  const [mode, setMode] = useState("preview")
  const [focus, setFocus] = useState(0)
  const [toast, setToast] = useState({ text: "", on: false })
  const toastTimer = useRef(0)

  // Build the 18-item Archive wall from Chetan's projects + stack/cert graphic cards.
  const wallItems: WallItem[] = useMemo(() => {
    const items: WallItem[] = []
    const frameLabels = ["Overview", "Interface", "Details"]
    for (const p of projects) {
      const imgs = p.images && p.images.length ? p.images : [CARD_ART.java]
      imgs.slice(0, 3).forEach((src, i) => {
        items.push({
          key: "p_" + p.name.toLowerCase().replace(/[^a-z0-9]/g, "") + "_" + i,
          title: p.name + " · " + (frameLabels[i] || "View " + (i + 1)),
          subtitle: [p.kind, p.year].filter(Boolean).join(" · "),
          src,
          summary: stripMarks(p.summary),
          href: p.href,
        })
      })
    }
    const cards: WallItem[] = [
      { key: "c_java", title: "Java & Algorithms", subtitle: "NPTEL · Core DSA", src: CARD_ART.java, summary: "Data Structures, OOP and algorithmic problem solving in Java." },
      { key: "c_firebase", title: "Firebase & Cloud Sync", subtitle: "Classmark · PaceFuel", src: CARD_ART.firebase, summary: "Authentication, Firestore persistence and multi-device sync." },
      { key: "c_gemini", title: "Gemini AI Integration", subtitle: "PaceFuel · Classmark", src: CARD_ART.gemini, summary: "AI wellness coaching, meal analysis and timetable parsing." },
      { key: "c_arduino", title: "Arduino & IoT Sensors", subtitle: "ClassVitals · C++", src: CARD_ART.arduino, summary: "RFID occupancy gating and live environmental monitoring." },
      { key: "c_claude", title: "Claude Academy", subtitle: "Anthropic · Nov 2026", src: CARD_ART.claude, summary: "Claude 101 & AI Capabilities and Limitations." },
      { key: "c_saylor", title: "Computer Architecture & SWE", subtitle: "Saylor University · Jun 2026", src: CARD_ART.saylor, summary: "Foundations in computer architecture and software engineering." },
    ]
    for (const c of cards) items.push(c)
    return items.slice(0, 18)
  }, [projects])

  // Build unified Index + Lightbox list: 4 Projects (mapped to their first wall frame) + 12 Certifications.
  const indexRows = useMemo(() => {
    const projectRows = projects.map((p, i) => ({
      name: p.name,
      meta: p.kind || p.tag || "Project",
      year: p.year || year,
      lbIndex: i * 3 < wallItems.length ? i * 3 : 0,
    }))
    const certRows = certifications.map((c, i) => ({
      name: c.title,
      meta: c.issuer || "Certification",
      year: c.issued || "Course",
      lbIndex: wallItems.length + i,
    }))
    return [...projectRows, ...certRows]
  }, [projects, certifications, wallItems.length, year])

  const lightboxItems: LightboxItem[] = useMemo(() => {
    const wall: LightboxItem[] = wallItems.map((w) => ({
      title: w.title,
      subtitle: w.subtitle,
      src: w.src,
      summary: w.summary,
      href: w.href,
    }))
    const certs: LightboxItem[] = certifications.map((c, i) => ({
      title: c.title,
      subtitle: [c.issuer, c.issued ? "Issued " + c.issued : "", c.expires ? "Expires " + c.expires : ""].filter(Boolean).join(" · "),
      src: makeCertCardUri(c, i),
      summary: c.issuer ? `Completed ${c.title} through ${c.issuer}.` : undefined,
    }))
    return [...wall, ...certs]
  }, [wallItems, certifications])

  const s = useRef({
    W: 0,
    H: 0,
    base: 260,
    off: {} as Record<string, number>,
    len: {} as Record<string, number>,
    wordX: 0,
    wordW: 1,
    centres: WORD.map(() => 0),
    hs: WORD.map(() => 260),
    tg: WORD.map(() => 260),
    cells: [] as El[],
    imgs: [] as El[],
    fine: false,
    still: false,
    ready: false,
    top: 0,
    left: 0,
    last: 0,
    clock: 0,
    px: -1,
    py: -1,
    over: false,
    touching: false,
    label: "",
    rx: 0,
    ry: 0,
    spin: 0,
    ga: 0.12,
    gw: 0,
    pokes: 0,
    fall: 0,
    fy: 0,
    fvy: 0,
    fr: 0,
    hy: 0,
    mode: "preview",
    gx: 0,
    gy: 0,
    dragX: 0,
    dragY: 0,
    dragging: false,
    lastP: 0,
    kinds: [] as number[],
    magnet: null as HTMLElement | null,
    magnetBox: null as DOMRect | null,
    visible: true,
    raf: 0,
    cache: new WeakMap() as WeakMap<object, Record<string, string>>,
    wallRef: wallItems,
  })
  s.current.wallRef = wallItems

  const put = (el: El | null | undefined, prop: string, val: string) => {
    if (!el) return
    const c = s.current.cache
    let m = c.get(el)
    if (!m) c.set(el, (m = {}))
    if (m[prop] === val) return
    m[prop] = val
    if (prop === "d" || prop === "transform@" || prop === "stroke-width") el.setAttribute(prop === "transform@" ? "transform" : prop, val)
    else if (prop.charCodeAt(0) === 45) el.style.setProperty(prop, val)
    else (el.style as unknown as Record<string, string>)[prop] = val
  }
  const flag = (el: El | null | undefined, name: string, on: boolean) => {
    if (!el) return
    if (on !== el.hasAttribute(name)) on ? el.setAttribute(name, "") : el.removeAttribute(name)
  }
  const say = (text: string) => {
    setToast({ text, on: true })
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast((t) => ({ ...t, on: false })), 2800)
  }

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const fp = window.matchMedia("(hover: hover) and (pointer: fine)")
    const sync = () => {
      s.current.still = rm.matches
      s.current.fine = fp.matches
      schedule()
    }
    sync()
    rm.addEventListener("change", sync)
    fp.addEventListener("change", sync)
    return () => {
      rm.removeEventListener("change", sync)
      fp.removeEventListener("change", sync)
    }
  }, [])

  // ---- the frame: one layout read (the root's box), then writes only
  const frame = (now: number) => {
    const st = s.current
    st.raf = 0
    const root = rootRef.current
    if (!root || !st.H) return
    const dt = st.last ? Math.min(64, now - st.last) : 16
    st.last = now
    st.clock += dt / 1000
    const rect = root.getBoundingClientRect()
    st.left = rect.left
    st.top = !st.ready || st.still ? rect.top : approach(st.top, rect.top, dt, 80)
    st.ready = true
    const top = st.top
    const H = st.H
    const W = st.W
    const e = els.current
    const at = (k: string) => top + (st.off[k] || 0)
    const seen = (k: string, pad = 0) => at(k) < H + pad && at(k) + (st.len[k] || 0) > -pad
    let busy = Math.abs(top - rect.top) > 0.4

    // 1 · hero: the morphing letters, the stickers riding them, the carton
    if (seen("hero")) {
      const heroUp = at("hero") + st.len.hero - H > -H * 0.98
      const pointing = (st.over && st.fine) || st.touching
      const px = !st.still && heroUp && pointing ? st.px - st.left : null
      stretchTargets(px, st.centres, W, st.base, st.tg)
      for (let i = 0; i < WORD.length; i++) {
        st.hs[i] = st.still ? st.tg[i] : approach(st.hs[i], st.tg[i], dt, TAU_LETTER)
        if (Math.abs(st.hs[i] - st.tg[i]) > 0.3) busy = true
        put(e["l" + i], "d", glyph(WORD[i], cellX(i), CELLS[i], st.hs[i], st.base))
      }
      // Gerald rides the bottom of the T (index 3) and sways
      const kb = st.hs[3] - 2
      if (st.fall > 0) {
        st.fall += dt
        st.fvy += 0.0026 * dt
        st.fy += st.fvy * dt
        st.fr += dt * 0.35
        if (st.fall > 2300) {
          st.fall = 0
          st.fy = 0
          st.fvy = 0
          st.fr = 0
          st.hy = -(st.base * 2.4)
          st.ga = 0.4
          st.gw = 0
        }
        busy = true
      } else if (!st.still) {
        st.hy = approach(st.hy, 0, dt, 140)
        const q = pendulum(st.ga, st.gw, dt)
        st.ga = q[0]
        st.gw = q[1]
        if (Math.abs(st.gw) > 0.01 || Math.abs(st.hy) > 0.5) busy = true
      }
      put(
        e.gerald,
        "transform@",
        "translate(" + f(cellMid(3)) + " " + f(kb + st.hy + st.fy) + ") rotate(" + f((st.ga * 180) / Math.PI + st.fr) + ")",
      )
      // the carton turns to look at the pointer and idles round about Y
      if (!st.still) {
        const look =
          pointing && heroUp
            ? lookAt((st.px - st.left - W / 2) / (W / 2), (st.py - stageTopAt(at("hero"), st.len.hero, H) - H / 2) / (H / 2))
            : { rx: 0, ry: 0 }
        st.rx = approach(st.rx, look.rx, dt, TAU_LOOK)
        st.ry = approach(st.ry, look.ry, dt, TAU_LOOK)
        st.spin = (st.spin + (SPIN * dt) / 1000) % 360
      }
      put(e.look, "transform", "rotateX(" + f(st.rx) + "deg) rotateY(" + f(st.ry) + "deg)")
      put(e.spin, "transform", "rotateY(" + f(st.spin) + "deg)")
      busy = busy || !st.still
    }

    // 2 · archive: preview → endless grid; scroll pans down, drag pans anywhere
    if (seen("archive")) {
      const p = st.still ? 0.5 : progressFrom(at("archive"), st.len.archive, H)
      if (Math.abs(p - st.lastP) > 0.004 && st.mode === "preview" && p > GRID_AT) {
        st.mode = "grid"
        setMode("grid")
      } else if (p <= GRID_AT * 0.5 && st.mode === "grid" && !st.still) {
        st.mode = "preview"
        setMode("preview")
      }
      st.lastP = p
      const pitch = pitchFor(W)
      const ph = pitch * ROW
      st.gx = st.still ? st.dragX : approach(st.gx, st.dragX, dt, 90)
      st.gy = st.still ? st.dragY - gridPanAt(p) * ph : approach(st.gy, st.dragY - gridPanAt(p) * ph, dt, 90)
      if (Math.abs(st.gx - st.dragX) > 0.3) busy = true
      const ox = wrap(st.gx, pitch)
      const oy = wrap(st.gy, ph)
      const c0 = Math.floor(-st.gx / pitch)
      const r0 = Math.floor(-st.gy / ph)
      const wall = st.wallRef
      const wallLen = Math.max(1, wall.length)
      for (let r = 0; r < POOL_R; r++)
        for (let c = 0; c < POOL_C; c++) {
          const k = r * POOL_C + c
          const cell = st.cells[k]
          if (!cell) continue
          const lr = r0 + r - 1
          const shift = lr & 1 ? pitch * 0.5 : 0
          put(cell, "transform", "translate3d(" + f(ox + (c - 1) * pitch + shift - pitch * 0.5) + "px," + f(oy + (r - 1) * ph) + "px,0)")
          const kind = cellKind(c0 + c - 1, lr, wallLen)
          if (st.kinds[k] !== kind) {
            st.kinds[k] = kind
            const item = wall[kind]
            if (item) put(st.imgs[k], "backgroundImage", "var(--bk-" + item.key + ")")
            put(st.imgs[k], "aspectRatio", SHAPES[(kind + lr + 6) % SHAPES.length])
            cell.setAttribute("data-k", String(kind))
          }
        }
      const total = Math.max(1, wall.length)
      const currentNum = Math.max(1, Math.min(total, Math.round(lerp(1, total, p))))
      const txt = "Frame " + ("000" + currentNum).slice(-4) + " / " + ("000" + total).slice(-4)
      if (e.count && e.count.textContent !== txt) e.count.textContent = txt
    }

    if (st.fine && st.over) put(cursorRef.current, "transform", "translate3d(" + f(st.px) + "px," + f(st.py) + "px,0)")
    if (busy && st.visible) schedule()
  }

  const schedule = () => {
    const st = s.current
    if (!st.raf && typeof window !== "undefined") st.raf = window.requestAnimationFrame(frame)
  }

  // ---- measure: section offsets, the stage, the wordmark's box (resize only)
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () => {
      const st = s.current
      const probe = probeRef.current
      st.W = root.offsetWidth
      st.H = probe ? probe.offsetHeight : 0
      for (const k of ["hero", "studio", "index", "archive", "foot"]) {
        const el = els.current[k] as HTMLElement | null
        if (!el) continue
        st.off[k] = el.offsetTop
        st.len[k] = el.offsetHeight
      }
      const w = els.current.word as HTMLElement | null
      if (w) {
        st.wordX = w.offsetLeft
        st.wordW = w.offsetWidth
      }
      const scale = st.wordW / VB_W
      st.centres = WORD.map((_, i) => st.wordX + cellMid(i) * scale)
      const b = baseFor(st.H, scale)
      if (b !== st.base) {
        st.base = b
        st.hs = WORD.map(() => b)
        st.tg = WORD.map(() => b)
        setBase(b)
      }
      st.cells = Array.from(root.querySelectorAll("[data-cell]")) as El[]
      st.imgs = st.cells.map((c) => c.firstElementChild as El)
      st.kinds = []
      const pitch = pitchFor(st.W)
      for (const c of st.cells) {
        put(c, "width", f(pitch) + "px")
        put(c, "height", f(pitch * ROW) + "px")
      }
      schedule()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    const onScroll = () => schedule()
    window.addEventListener("scroll", onScroll, { passive: true })
    const io = new IntersectionObserver((list) => {
      s.current.visible = list.some((x) => x.isIntersecting)
      if (s.current.visible) schedule()
    })
    io.observe(root)
    return () => {
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("scroll", onScroll)
      const st = s.current
      if (st.raf) window.cancelAnimationFrame(st.raf)
      st.raf = 0
    }
  }, [])

  useEffect(() => {
    s.current.mode = mode
  }, [mode])

  // ---- lightbox keys
  useEffect(() => {
    if (lb < 0) return
    const len = lightboxItems.length
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setLb(-1)
      else if (ev.key === "ArrowRight") setLb((i) => (i + 1) % len)
      else if (ev.key === "ArrowLeft") setLb((i) => (i + len - 1) % len)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lb, lightboxItems.length])

  // ---- pointer: letters, carton, context label, magnets
  const releaseMagnet = () => {
    const st = s.current
    const m = st.magnet
    if (m) {
      m.style.transform = ""
      m.removeAttribute("data-near")
      const inner = m.firstElementChild as HTMLElement | null
      if (inner && m.classList.contains("bkm-cta")) inner.style.transform = ""
    }
    st.magnet = null
    st.magnetBox = null
  }
  const onMove = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const st = s.current
    if (ev.pointerType !== "mouse") {
      if (st.touching) {
        st.px = ev.clientX
        st.py = ev.clientY
        schedule()
      }
      return
    }
    st.px = ev.clientX
    st.py = ev.clientY
    st.over = true
    const t = ev.target as Element
    const hit = t.closest ? (t.closest("[data-cursor]") as HTMLElement | null) : null
    const label = hit ? hit.getAttribute("data-cursor") || "" : ""
    if (label !== st.label) {
      st.label = label
      if (labelRef.current) labelRef.current.textContent = label
      flag(cursorRef.current, "data-label", !!label)
    }
    const mag = st.fine && !st.still && t.closest ? (t.closest("[data-magnet]") as HTMLElement | null) : null
    if (mag !== st.magnet) {
      releaseMagnet()
      if (mag) {
        st.magnet = mag
        st.magnetBox = mag.getBoundingClientRect()
        mag.setAttribute("data-near", "")
      }
    }
    if (st.magnet && st.magnetBox) {
      const bx = st.magnetBox
      const dx = ev.clientX - (bx.left + bx.width / 2)
      const dy = ev.clientY - (bx.top + bx.height / 2)
      st.magnet.style.transform = "translate(" + (dx * 0.22).toFixed(1) + "px," + (dy * 0.32).toFixed(1) + "px)"
      const inner = st.magnet.firstElementChild as HTMLElement | null
      if (inner && st.magnet.classList.contains("bkm-cta")) inner.style.transform = "translate(" + (dx * 0.12).toFixed(1) + "px," + (dy * 0.16).toFixed(1) + "px)"
    }
    schedule()
  }
  const onLeave = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const st = s.current
    if (ev.pointerType === "mouse") st.over = false
    flag(cursorRef.current, "data-label", false)
    st.label = ""
    releaseMagnet()
    schedule()
  }
  const onDown = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const st = s.current
    if (ev.pointerType !== "mouse") {
      st.touching = true
      st.px = ev.clientX
      st.py = ev.clientY
      schedule()
    }
  }
  const onUp = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (ev.pointerType !== "mouse") {
      s.current.touching = false
      schedule()
    }
  }

  // ---- the archive grid: drag to pan
  const gridDown = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (ev.pointerType !== "mouse" || ev.button !== 0) return
    const st = s.current
    st.dragging = false
    const sx = ev.clientX
    const sy = ev.clientY
    const bx = st.dragX
    const by = st.dragY
    const move = (e: PointerEvent) => {
      const dx = e.clientX - sx
      const dy = e.clientY - sy
      if (!st.dragging && Math.abs(dx) + Math.abs(dy) > 5) st.dragging = true
      st.dragX = bx + dx
      st.dragY = by + dy
      schedule()
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.setTimeout(() => (st.dragging = false), 0)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
  }
  const openCell = (ev: { currentTarget: Element }) => {
    if (s.current.dragging) return
    const k = Number(ev.currentTarget.getAttribute("data-k") || 0)
    setFocus(k % wallItems.length)
    s.current.mode = "preview"
    setMode("preview")
  }

  // ---- Gerald: poke him and he swings; poke him five times and he lets go
  const poke = () => {
    const st = s.current
    if (st.fall > 0) return
    st.pokes += 1
    if (letsGo(st.pokes) && !st.still) {
      st.fall = 1
      st.fvy = -0.55
      say("Gerald let go. He's fine, he bounces.")
    } else {
      st.gw += (st.pokes % 2 ? 1 : -1) * (2.2 + Math.random())
      if (st.pokes === 3) say("Careful. He's not very strong.")
    }
    schedule()
  }
  const pokeKey = (ev: ReactKeyboardEvent) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault()
      poke()
    }
  }
  const boing = (ev: { currentTarget: Element }) => {
    const el = ev.currentTarget
    el.removeAttribute("data-boing")
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => el.setAttribute("data-boing", "")))
  }

  // ---- nav: jump to a section
  const jump = (k: string) => {
    const st = s.current
    const root = rootRef.current
    if (!root) return
    const y = window.scrollY + root.getBoundingClientRect().top + (st.off[k] || 0) + (k === "archive" ? st.H * 0.4 : 0)
    window.scrollTo({ top: y, behavior: st.still ? "auto" : "smooth" })
  }
  const copyEmail = () => {
    const done = () => say("Copied. Looking forward to connecting!")
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, () => say(email))
    else say(email)
  }
  const rotate = () => {
    const n = nextTheme(theme)
    setTheme(n)
    say(THEMES[n].name + ".")
  }

  const vbh = vbH(base)
  const th = THEMES[theme]
  const vars = { "--blue": th.bg, "--butter": th.fg, "--deep": th.deep } as Record<string, string>
  BOX_KEYS.forEach((k, i) => {
    vars["--bk-" + k] = `url("${CARTON_ART[i]}")`
  })
  for (const w of wallItems) {
    vars["--bk-" + w.key] = `url("${w.src}")`
  }
  const rootStyle = { ...vars, ...style } as CSSProperties
  const stage = { height } as CSSProperties

  const row = (n: number, from: number) => Array.from({ length: n }, (_, j) => (from + j * 5) % wallItems.length)
  const safeFocus = focus % wallItems.length
  const focusedItem = wallItems[safeFocus] || wallItems[0]

  const primaryLink = links[0] || { label: "GitHub", href: "https://github.com/chetanvhsk-wq" }
  const primaryAction: Action = { label: `Open ${primaryLink.label}`, href: primaryLink.href }

  const aboutParagraphs = [
    bio ? stripMarks(bio) : "I’m Chetan Venugopala, a Computer Science student at CMR University in Bengaluru.",
    skillsIntro || "I enjoy building across software, AI, data analytics and connected hardware prototypes.",
    facts.length ? facts.map((x) => x.text).join(" · ") + "." : "Always learning, building, and exploring.",
  ]

  const stackItems = tools.length
    ? tools.map((t) => ({ name: t.name, note: t.note }))
    : skills.slice(0, 8).map((sk) => ({ name: sk, note: undefined }))

  const fanKeys = [wallItems[3]?.key || wallItems[0].key, wallItems[0].key, wallItems[wallItems.length - 2]?.key || wallItems[0].key]
  const activeLb = lb >= 0 ? lightboxItems[lb] : null

  return (
    <div
      ref={rootRef}
      className={"bkm-root portfolio-root" + (className ? " " + className : "")}
      style={rootStyle}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <style>{FONTS + CSS}</style>
      <div ref={probeRef} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 1, height, visibility: "hidden", pointerEvents: "none" }} />

      <div className="bkm-chrome">
        <nav className="bkm-nav" aria-label="Main">
          <button type="button" className="bkm-pill bkm-brand" data-magnet="" onClick={() => jump("hero")}>
            <span>{(title || "Chetan").toUpperCase()}</span>
            <small>©{year}</small>
            <span className="bkm-sr">, back to top</span>
          </button>
          {[
            ["studio", "About"],
            ["index", "Index"],
            ["archive", "Archive"],
          ].map(([k, label]) => (
            <button key={k} type="button" className="bkm-pill bkm-link" data-magnet="" onClick={() => jump(k)}>
              {roll(label)}
              <span className="bkm-sr">{label}</span>
            </button>
          ))}
          <button type="button" className="bkm-pill bkm-badge" data-cursor={"Theme: " + th.name} aria-label={"Change colours (now " + th.name + ")"} onClick={rotate}>
            <svg viewBox="0 0 30 30" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <ellipse key={k} cx="15" cy="8.6" rx="3.6" ry="6" fill="currentColor" transform={"rotate(" + k * 60 + " 15 15)"} opacity={k % 2 ? 0.55 : 1} />
              ))}
              <circle cx="15" cy="15" r="3.4" fill="var(--butter)" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </nav>
      </div>

      {/* 1 · hero */}
      <section ref={reg("hero")} className="bkm-track" style={{ height: "calc(" + height + " * " + TRACK.hero + ")" }} aria-label={name + ", " + role}>
        <div className="bkm-stage bkm-speck" style={stage}>
          <div ref={reg("word")} className="bkm-word">
            <h1 className="bkm-sr">{name}</h1>
            <svg viewBox={"0 0 " + VB_W + " " + vbh} aria-hidden="true">
              <clipPath id={clipId}>
                <rect x={-20} y={0} width={VB_W + 40} height={vbh + 400} />
              </clipPath>
              <g clipPath={"url(#" + clipId + ")"}>
                {WORD.map((ch, i) => (
                  <path key={i} ref={reg("l" + i)} d={glyph(ch, cellX(i), CELLS[i], base, base)} strokeWidth={T} />
                ))}
              </g>
              {/* blob peeks out of the top cup of the H */}
              <g transform={"translate(" + (cellMid(1) - 25) + " " + 2 + ")"}>
                <g className="bkm-perch bkm-hit" data-cursor="Boop" onClick={boing}>
                  <image href={STICKERS.s0} width={50} height={54} preserveAspectRatio="xMidYMid meet" />
                </g>
              </g>
              {/* aubergine hides inside the C's mouth */}
              <image
                href={STICKERS.s2}
                x={cellMid(0) - 10}
                y={base * 0.44 - 28}
                width={44}
                height={67}
                preserveAspectRatio="xMidYMid meet"
                transform={"rotate(8 " + cellMid(0) + " " + base * 0.46 + ")"}
              />
              {/* Gerald rides the bottom of the T */}
              <g ref={reg("gerald")} transform={"translate(" + cellMid(3) + " " + (base - 2) + ")"}>
                <g className="bkm-hit" role="button" tabIndex={0} aria-label="Poke Gerald" data-cursor="Poke" onClick={poke} onKeyDown={pokeKey}>
                  <image href={STICKERS.s1} x={-40} y={-9} width={80} height={100} preserveAspectRatio="xMidYMid meet" />
                </g>
              </g>
            </svg>
          </div>

          <div className="bkm-box" aria-hidden="true">
            <div className="bkm-pose">
              <div ref={reg("look")} className="bkm-look">
                <div ref={reg("spin")} className="bkm-spin">
                  <div className="bkm-body">
                    {BOX_KEYS.map((k, i) => (
                      <div key={k} className={"bkm-face bkm-f" + i + (i < 2 ? " bkm-fz" : i < 4 ? " bkm-fx" : " bkm-fy")} style={bg(k)} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <svg className="bkm-sigfix" viewBox="0 0 220 90" aria-hidden="true">
            <path d={SIG_CHETAN} />
          </svg>
          <p className="bkm-copy">
            {role} at CMR University. Building across web, Android, AI and connected hardware in {location}.
          </p>
        </div>
      </section>

      {/* 2 · about (studio panel) */}
      <section ref={reg("studio")} className="bkm-panel bkm-stars" style={{ marginTop: "calc(" + height + " * -1)" }} aria-labelledby="bkm-studio">
        <h2 id="bkm-studio" className="bkm-h2">
          About
        </h2>
        <img className="bkm-star" src={STICKERS.s3} alt="" width={140} height={140} />
        <div className="bkm-cols">
          <div className="bkm-about">
            {aboutParagraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <div className="bkm-col">
            <h3 className="bkm-mono">( Stack &amp; Skills )</h3>
            <ul>
              {stackItems.map((item) => (
                <li key={item.name}>
                  {item.name}
                  {item.note ? <small>{item.note}</small> : null}
                </li>
              ))}
              {skills.length > 0 && (
                <li>
                  <small>{skills.slice(0, 6).join(" · ")}</small>
                </li>
              )}
            </ul>
          </div>
          <div className="bkm-col">
            <h3 className="bkm-mono">( Education )</h3>
            <ul>
              {education.map((ed) => (
                <li key={ed.title}>
                  {ed.place || ed.title}
                  <small>{[ed.place ? ed.title : "", ed.period].filter(Boolean).join(" · ")}</small>
                </li>
              ))}
            </ul>
          </div>
          <div className="bkm-col">
            <h3 className="bkm-mono">( Say hi )</h3>
            <ul>
              <li>
                <a href={"mailto:" + email} data-cursor="Write me">
                  {email}
                </a>
              </li>
              {links.map((lk) => (
                <li key={lk.label}>
                  <a href={lk.href} target="_blank" rel="noreferrer" data-cursor={lk.label}>
                    {lk.label} ↗
                  </a>
                </li>
              ))}
              <li>
                <small>{location}</small>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3 · index */}
      <section ref={reg("index")} className="bkm-index bkm-stars" aria-labelledby="bkm-index">
        <h2 id="bkm-index" className="bkm-h2">
          Index<sup>( projects &amp; certs )</sup>
        </h2>
        <div className="bkm-thead" aria-hidden="true">
          <span>Name</span>
          <span>Stack / Issuer</span>
          <span>Year</span>
          <span />
        </div>
        <div role="list">
          {indexRows.map((rowItem) => (
            <button
              key={rowItem.name}
              type="button"
              role="listitem"
              className="bkm-row"
              data-cursor="Open"
              onClick={() => setLb(rowItem.lbIndex)}
            >
              <span>{rowItem.name}</span>
              <span className="bkm-dim">{rowItem.meta}</span>
              <span className="bkm-dim">{rowItem.year}</span>
              <span className="bkm-arrow">
                <Arrow />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4 · archive */}
      <section ref={reg("archive")} className="bkm-track bkm-arch" data-mode={mode} style={{ height: "calc(" + height + " * " + TRACK.archive + ")" }} aria-labelledby="bkm-archive">
        <div className="bkm-stage bkm-stars" style={stage} onPointerDown={gridDown}>
          <div className="bkm-grid" aria-hidden={mode !== "grid"}>
            {Array.from({ length: POOL_C * POOL_R }, (_, k) => (
              <button
                key={k}
                type="button"
                className="bkm-cell"
                data-cell=""
                data-k="0"
                data-cursor="Look closer"
                tabIndex={mode === "grid" && k % 9 === 4 && k < 80 ? 0 : -1}
                aria-label="Open this archive frame"
                onClick={openCell}
              >
                <i />
              </button>
            ))}
          </div>
          <div className="bkm-pv">
            <div className="bkm-pvrow">
              {row(3, safeFocus + 1).map((k, j) => (
                <button
                  key={"l" + j}
                  type="button"
                  aria-label={"Show " + wallItems[k].title}
                  data-cursor="Show"
                  style={{ ...bg(wallItems[k].key), right: "calc(50% + min(31.5vh, 41vw) * .75 + " + (5 + j * 13) + "vw)" }}
                  onClick={() => setFocus(k)}
                  tabIndex={mode === "preview" ? 0 : -1}
                />
              ))}
              {row(3, safeFocus + 3).map((k, j) => (
                <button
                  key={"r" + j}
                  type="button"
                  aria-label={"Show " + wallItems[k].title}
                  data-cursor="Show"
                  style={{ ...bg(wallItems[k].key), left: "calc(50% + min(31.5vh, 41vw) * .75 + " + (5 + j * 13) + "vw)" }}
                  onClick={() => setFocus(k)}
                  tabIndex={mode === "preview" ? 0 : -1}
                />
              ))}
            </div>
            <button
              type="button"
              className="bkm-pvbig bkm-hit"
              style={bg(focusedItem.key)}
              aria-label={"Open " + focusedItem.title + " full size"}
              data-cursor="Open"
              onClick={() => setLb(safeFocus)}
            />
            <span className="bkm-pvcap bkm-mono">{focusedItem.title} · scroll for the wall</span>
          </div>
          <h2 id="bkm-archive" className="bkm-archtitle">
            Archive
          </h2>
          <span ref={reg("count")} className="bkm-count bkm-mono" aria-hidden="true">
            Frame 0001 / {("000" + wallItems.length).slice(-4)}
          </span>
        </div>
      </section>

      {/* 5 · footer */}
      <footer ref={reg("foot")} className="bkm-foot bkm-speck" aria-labelledby="bkm-foot">
        <h2 id="bkm-foot" className="bkm-big">
          Got an idea
          <br />
          to build?
        </h2>
        <button type="button" className="bkm-fan" data-cursor="Fan out" aria-label="Open featured project cards" onClick={() => setLb(0)}>
          <i style={{ ...bg(fanKeys[0]), "--r": "-7deg" } as CSSProperties} />
          <i style={{ ...bg(fanKeys[1]), "--r": "6deg" } as CSSProperties} />
          <i style={{ ...bg(fanKeys[2]), "--r": "-1deg" } as CSSProperties} />
          <img src={STICKERS.s2} alt="" width={196} height={300} />
        </button>
        <p className="bkm-sub">
          {letter ? letter.split("\n\n").slice(-1)[0] : "Always learning, building and exploring new ideas in software, AI and connected technology."}
        </p>
        <div className="bkm-ctas">
          <ActionEl a={primaryAction} className="bkm-pill bkm-cta" cursor="Let's go">
            <span>
              {primaryAction.label}
              <Arrow />
            </span>
          </ActionEl>
          <button type="button" className="bkm-pill bkm-cta bkm-ghost" data-magnet="" data-cursor="Copy" onClick={copyEmail}>
            <span>{email}</span>
          </button>
        </div>
        <div className="bkm-strip" aria-hidden="true">
          {[0, 1].map((n) => (
            <div key={n}>
              {wallItems.map((w, i) => (
                <i key={w.key} style={{ ...bg(w.key), "--t": ((i % 5) - 2) * 4 + "deg" } as CSSProperties} />
              ))}
            </div>
          ))}
        </div>
        <div className="bkm-legal">
          <svg className="bkm-sig" viewBox="0 0 220 90" aria-label={name + " signature"} role="img">
            <path d={SIG_CHETAN} />
          </svg>
          <span className="bkm-mono">
            © {year} {name} · {location}
          </span>
          <button type="button" className="bkm-top bkm-mono" data-cursor="Wheee" onClick={() => jump("hero")}>
            Back to top ↑
          </button>
        </div>
      </footer>

      {activeLb && (
        <div className="bkm-lb" role="dialog" aria-modal="true" aria-label={activeLb.title} onClick={() => setLb(-1)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img key={lb} src={activeLb.src} alt={activeLb.title} width={520} height={520} />
            {(activeLb.summary || activeLb.href) && (
              <div className="bkm-lbinfo">
                {activeLb.summary && <p>{activeLb.summary}</p>}
                {activeLb.href && (
                  <a className="bkm-lbext bkm-mono" href={activeLb.href} target="_blank" rel="noreferrer">
                    View on GitHub ↗
                  </a>
                )}
              </div>
            )}
            <figcaption>
              <button
                type="button"
                className="bkm-lbbtn"
                aria-label="Previous"
                onClick={() => setLb((i) => (i + lightboxItems.length - 1) % lightboxItems.length)}
              >
                ←
              </button>
              <span className="bkm-mono">
                {activeLb.title} · {lb + 1}/{lightboxItems.length}
              </span>
              <button type="button" className="bkm-lbbtn" aria-label="Next" onClick={() => setLb((i) => (i + 1) % lightboxItems.length)}>
                →
              </button>
              <button type="button" className="bkm-lbbtn" aria-label="Close" onClick={() => setLb(-1)}>
                ×
              </button>
            </figcaption>
          </figure>
        </div>
      )}

      <div className="bkm-toast" data-on={toast.on ? "" : undefined} role="status" aria-live="polite">
        {toast.text}
      </div>
      <div ref={cursorRef} className="bkm-cursor" aria-hidden="true">
        <span ref={labelRef} className="bkm-clab bkm-mono" />
      </div>
    </div>
  )
}

function ActionEl({ a, className, cursor, children }: { a: Action; className: string; cursor: string; children?: ReactNode }) {
  const props = { className, "data-magnet": "", "data-cursor": cursor }
  if (a.href) {
    return (
      <a href={a.href} target="_blank" rel="noreferrer" onClick={a.onClick} {...props}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" onClick={a.onClick} {...props}>
      {children}
    </button>
  )
}
