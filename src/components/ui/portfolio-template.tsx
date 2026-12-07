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
import { FONTS, STICKERS } from "./bunkum-assets"
import { CARD_ART, CARTON_ART, PROJECT_ART, certCardUri } from "./bunkum-art"
import ContactModal from "./ContactModal"
import gta6Cover from "../../assets/game-covers/gta6.jpg"
import rdr2Cover from "../../assets/game-covers/rdr2.jpg"
import gta5Cover from "../../assets/game-covers/gta5.jpg"
import cyberpunkCover from "../../assets/game-covers/cyberpunk2077.jpg"
import re2Cover from "../../assets/game-covers/re2.jpg"
import sekiroCover from "../../assets/game-covers/sekiro.jpg"
import itTakesTwoCover from "../../assets/game-covers/ittakestwo.jpg"
import spiderman2Cover from "../../assets/game-covers/spiderman2.jpg"
import tlou2Cover from "../../assets/game-covers/tlou2.jpg"
import alanWake2Cover from "../../assets/game-covers/alanwake2.jpg"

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

const BEYOND_CODE_GAMES = [
  { title: "Grand Theft Auto VI", cover: gta6Cover, learned: "Open worlds work best when they reward curiosity. The small details make a place feel alive." },
  { title: "Red Dead Redemption 2", cover: rdr2Cover, learned: "Patience, atmosphere and character can carry a story as much as action can." },
  { title: "Grand Theft Auto V", cover: gta5Cover, learned: "A strong sense of place and clear character contrast can make a huge world easy to remember." },
  { title: "Cyberpunk 2077", cover: cyberpunkCover, learned: "Ambitious systems become meaningful when they serve the people and stories inside them." },
  { title: "Resident Evil 2", cover: re2Cover, learned: "Tension comes from limitation: fewer resources can make every decision matter more." },
  { title: "Sekiro: Shadows Die Twice", cover: sekiroCover, learned: "Progress often comes from changing your approach instead of forcing the same solution." },
  { title: "It Takes Two", cover: itTakesTwoCover, learned: "Good collaboration gives both people a meaningful role and keeps the experience moving." },
  { title: "Marvel's Spider-Man 2", cover: spiderman2Cover, learned: "Movement can be a form of storytelling when the world is designed to invite exploration." },
  { title: "The Last of Us Part II", cover: tlou2Cover, learned: "Stories can be uncomfortable and still be worth hearing when they make you reconsider a perspective." },
  { title: "Alan Wake II", cover: alanWake2Cover, learned: "Style, sound and structure can work together to make a game feel like a place you are dreaming through." },
] as const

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
export const STRETCH = 1.66
export const NEAR = 0.139
export const FAR = 0.462
export const TAU_LETTER = 105
export const baseFor = (H: number, scale: number) => (scale > 0 ? Math.max(Math.round((0.37 * H) / scale), 120) : 240)
export const vbH = (base: number) => Math.ceil(base * STRETCH + 120)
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
      // Three independent subpaths keep top-left and bottom-right corners crisp with zero miter notches.
      return "M" + f(a) + " 0V" + f(h) + "M" + f(b) + " 0V" + f(h) + "M" + f(a) + " " + f(top * 0.5) + "L" + f(b) + " " + f(h - top * 0.5)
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

// ---- themes: each palette defines bg, fg (hero/footer ink), deep, and high-contrast pill colours
export const THEMES = [
  { name: "Cobalt", bg: "#2731e8", fg: "#ffe98a", deep: "#0d137a", pillBg: "#ffe98a", pillFg: "#0d137a" },
  { name: "Tomato", bg: "#ff4a2e", fg: "#4a0600", deep: "#3d0702", pillBg: "#4a0600", pillFg: "#fff4e6" },
  { name: "Night", bg: "#0c0c10", fg: "#f6f1e3", deep: "#000000", pillBg: "#f6f1e3", pillFg: "#0c0c10" },
  { name: "Pistachio", bg: "#b9e27c", fg: "#16300d", deep: "#0f2208", pillBg: "#16300d", pillFg: "#f4fbe8" },
] as const
export const nextTheme = (i: number) => (i + 1) % THEMES.length

// ---- the archive: a preview card that zooms out to an endless grid
export const GRID_AT = 0.06
export const pitchFor = (W: number) => (W < 640 ? W / 4.5 : W < 1000 ? W / 8 : W / 13.5)
export const wrap = (x: number, m: number) => (m > 0 ? ((x % m) + m) % m : 0)
export const cellKind = (c: number, r: number, n: number) => (((c * 7 + r * 11 + ((r & 1) ? 3 : 0)) % n) + n) % n
export const ROW = 1.28
export const gridPanAt = (p: number) => Math.max(0, p - GRID_AT) * 18
// #endregion

/* ------------------------------------------------------------- helpers */

const SHAPES = ["1/1", "4/5", "5/4", "1/1", "3/4", "4/3"]
const POOL_C = 16
const POOL_R = 10
const BOX_KEYS = ["box0", "box1", "box2", "box3", "box4", "box5"] as const

const stripMarks = (s: string) => s.replace(/\*([^*]+)\*/g, "$1").replace(/\[([^\]]+)\]/g, "$1")

/* ------------------------------------------------------------- styles */

const CSS =
  ".bkm-root{--blue:#2731e8;--deep:#0d137a;--butter:#ffe98a;--pill-bg:#ffe98a;--pill-fg:#0d137a;--cream:#fff8dc;--ink:#0c0c10;--paper:#f6f1e3;position:relative;overflow:clip;background:var(--ink);color:var(--paper);font-family:BkmSans,'Inter Tight',ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased;isolation:isolate}" +
  ".dark .bkm-root{--ink:#08080b}" +
  ".bkm-root *{box-sizing:border-box}" +
  ".bkm-root svg,.bkm-root img{max-width:none}" +
  ".bkm-mono{font-family:BkmMono,'JetBrains Mono',ui-monospace,monospace;font-size:11px;line-height:1.35;letter-spacing:.06em;text-transform:uppercase}" +
  ".bkm-speck{background-color:var(--blue);background-image:radial-gradient(circle at 30% 40%,rgba(255,255,255,.14) 0 1.2px,transparent 1.8px),radial-gradient(circle at 70% 60%,rgba(0,0,0,.22) 0 1.6px,transparent 2.3px),radial-gradient(circle at 50% 50%,rgba(255,255,255,.08) 0 2.4px,transparent 3px);background-size:37px 41px,53px 47px,113px 97px}" +
  ".bkm-stars{background-color:var(--ink);background-image:radial-gradient(circle at 20% 30%,rgba(246,241,227,.42) 0 1px,transparent 1.6px),radial-gradient(circle at 80% 70%,rgba(246,241,227,.22) 0 1.3px,transparent 2px),radial-gradient(circle at 50% 50%,rgba(246,241,227,.12) 0 2px,transparent 2.6px);background-size:71px 83px,113px 97px,197px 181px}" +
  /* nav: pills in high-contrast theme colours, labels roll up right-to-left */
  ".bkm-chrome{position:sticky;top:0;height:0;z-index:50}" +
  ".bkm-nav{position:absolute;left:0;right:0;top:0;display:grid;grid-template-columns:minmax(150px,2fr) repeat(4,minmax(86px,1fr)) 48px;align-items:center;gap:clamp(5px,.8vw,8px);padding:18px 18px 0;pointer-events:none}" +
  ".bkm-pill{position:relative;display:flex;align-items:center;justify-content:center;min-width:0;width:100%;height:48px;padding:0 14px;border:0;border-radius:51px;background:var(--pill-bg);color:var(--pill-fg);font:inherit;font-size:17px;font-weight:700;letter-spacing:-.015em;text-decoration:none;cursor:pointer;pointer-events:auto;transition:transform .55s cubic-bezier(.2,1.6,.4,1)}" +
  ".bkm-more-tab{height:48px;padding:0 16px 0 18px}" +
  ".bkm-pill[data-near]{transition:transform .1s linear}" +
  ".bkm-pill:focus-visible,.bkm-hit:focus-visible{outline:2px solid var(--pill-bg);outline-offset:3px}" +
  ".bkm-brand{justify-content:space-between;font-weight:800;letter-spacing:.01em}" +
  ".bkm-brand small{font-size:14px;font-weight:700;letter-spacing:-.02em}" +
  ".bkm-link{justify-content:center}" +
  ".bkm-roll{position:relative;display:inline-flex;overflow:hidden;line-height:1.16;padding-bottom:.04em}" +
  ".bkm-roll>span{display:inline-block;transition:transform .42s cubic-bezier(.3,1.75,.55,1);transition-delay:calc((var(--n) - 1 - var(--i)) * 30ms);text-shadow:0 1.16em 0 currentColor}" +
  "@media (hover:hover){.bkm-pill:hover .bkm-roll>span{transform:translateY(-1.16em)}}" +
  ".bkm-badge{flex:none;width:48px;padding:0;justify-content:center}" +
  ".bkm-badge svg{width:30px;height:30px;animation:bkm-turn 9s linear infinite}" +
  "@keyframes bkm-turn{to{transform:rotate(360deg)}}" +
  "@keyframes bkm-scribble{to{stroke-dashoffset:-26}}" +
  /* hero */
  ".bkm-track{position:relative}" +
  ".bkm-panel,.bkm-index,.bkm-foot{contain:layout paint style}" +
  ".bkm-stage{position:sticky;top:0;overflow:hidden}" +
  ".bkm-word{position:absolute;left:18px;right:18px;top:clamp(76px,9.3vh,96px)}" +
  ".bkm-word svg{display:block;width:100%;height:auto;overflow:visible}" +
  ".bkm-word path{fill:none;stroke:var(--butter);stroke-linecap:butt;stroke-linejoin:miter;stroke-miterlimit:2}" +
  ".bkm-perch{transform-box:fill-box;transform-origin:50% 100%}" +
  ".bkm-perch[data-boing]{animation:bkm-boing .6s cubic-bezier(.3,1.8,.5,1)}" +
  "@keyframes bkm-boing{0%{transform:scale(1.25,.7)}45%{transform:scale(.85,1.2) translateY(-14px)}100%{transform:none}}" +
  ".bkm-hit{cursor:pointer;outline:none}" +
  ".bkm-sigfix{position:absolute;left:18px;bottom:18px;width:82px;height:auto;color:var(--butter);z-index:4;pointer-events:none}" +
  ".bkm-sigfix path,.bkm-sig path{fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}" +
  ".bkm-copy{position:absolute;right:18px;bottom:18px;max-width:320px;margin:0;text-align:right;font-size:14px;line-height:1.35;font-weight:700;color:var(--butter);z-index:4}" +
  /* the carton */
  ".bkm-box{position:absolute;left:50%;top:53%;--s:clamp(104px,13.6vw,206px);width:var(--s);height:calc(var(--s) * 1.86);margin:calc(var(--s) * -.93) 0 0 calc(var(--s) * -.5);perspective:1100px;pointer-events:auto;touch-action:none;cursor:grab;z-index:3}" +
  ".bkm-box[data-dragging]{cursor:grabbing}" +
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
  ".bkm-panel{position:relative;z-index:4;padding:clamp(108px,14vh,148px) clamp(24px,3.2vw,48px) clamp(80px,12vh,130px)}" +
  ".bkm-h2{margin:0 0 clamp(36px,6vh,60px);text-align:center;font-weight:800;font-size:clamp(40px,4.4vw,64px);line-height:1.02;letter-spacing:-.025em;color:var(--paper)}" +
  ".bkm-h2 sup{font-family:BkmMono,'JetBrains Mono',ui-monospace,monospace;font-size:12px;font-weight:500;letter-spacing:.06em;vertical-align:super;margin-left:.65em;color:rgba(246,241,227,.72)}" +
  ".bkm-cols{display:grid;grid-template-columns:1.75fr 1fr 1fr 1.05fr;gap:clamp(24px,3vw,48px);align-items:start}" +
  ".bkm-about p{margin:0 0 1.15em;max-width:44ch;font-size:15px;line-height:1.58;font-weight:400;color:rgba(246,241,227,.86)}" +
  ".bkm-about p:first-child{font-size:clamp(17px,1.4vw,20px);line-height:1.45;font-weight:500;color:var(--paper)}" +
  ".bkm-experience{margin-top:34px;max-width:44ch}" +
  ".bkm-experience h3{margin:0 0 16px;color:rgba(246,241,227,.72)}" +
  ".bkm-experience-item{padding:0 0 18px;border-bottom:1px solid rgba(246,241,227,.14)}" +
  ".bkm-experience-item+.bkm-experience-item{padding-top:18px}" +
  ".bkm-experience-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px}" +
  ".bkm-experience-item strong{font-size:16px;color:var(--paper)}" +
  ".bkm-experience-item span,.bkm-experience-item small{font-size:12px;color:rgba(246,241,227,.62)}" +
  ".bkm-experience-item>p{margin:7px 0 0!important;font-size:13px;line-height:1.5;color:rgba(246,241,227,.76)}" +
  ".bkm-more-panel{display:grid;grid-template-columns:1.2fr 1fr;gap:clamp(24px,5vw,82px);margin-top:clamp(48px,8vh,86px);padding:clamp(24px,3.2vw,48px);border:1px solid rgba(246,241,227,.22);border-radius:18px;background:linear-gradient(135deg,rgba(39,49,232,.34),rgba(246,241,227,.06));animation:bkm-more-in .45s ease both}" +
  "@keyframes bkm-more-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
  ".bkm-more-panel .bkm-mono{margin:0 0 16px;color:var(--butter)}" +
  ".bkm-more-panel h3{max-width:16ch;margin:0;font-size:clamp(26px,3vw,44px);line-height:1.03;letter-spacing:-.03em;color:var(--paper)}" +
  ".bkm-more-copy{align-self:end;max-width:38ch}" +
  ".bkm-more-copy p{margin:0 0 20px;font-size:15px;line-height:1.6;color:rgba(246,241,227,.82)}" +
  ".bkm-more-copy a{color:var(--butter);font-weight:700;text-decoration:none}" +
  ".bkm-beyond{position:fixed;inset:0;z-index:75;overflow:auto;background:var(--ink);color:var(--paper);animation:bkm-fade .24s both}" +
  ".bkm-beyond-head{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:16px 18px;border-bottom:1px solid rgba(246,241,227,.14);position:sticky;top:0;z-index:2;background:rgba(12,12,16,.9);backdrop-filter:blur(10px)}" +
  ".bkm-beyond-title{margin:0;font-size:clamp(22px,3vw,36px);font-weight:800;letter-spacing:-.04em}" +
  ".bkm-beyond-back{height:42px;padding:0 16px;border:0;border-radius:999px;background:var(--pill-bg);color:var(--pill-fg);font:inherit;font-weight:700;cursor:pointer}" +
  ".bkm-beyond-body{padding:clamp(34px,6vw,86px) clamp(18px,5vw,72px) 70px;max-width:1240px;margin:0 auto}" +
  ".bkm-beyond-hero{display:grid;grid-template-columns:1.15fr 1fr;align-items:center;gap:clamp(24px,6vw,90px);min-height:360px}" +
  ".bkm-beyond-kicker{margin:0 0 16px;color:var(--butter)}" +
  ".bkm-beyond-hero h3{margin:0;max-width:9ch;font-size:clamp(48px,8vw,112px);line-height:.84;letter-spacing:-.06em;color:var(--paper)}" +
  ".bkm-beyond-intro{max-width:44ch;margin:24px 0 0;font-size:17px;line-height:1.55;color:rgba(246,241,227,.78)}" +
  ".bkm-beyond-setup{max-width:70ch;margin:0 0 56px;padding:24px 0;border-top:1px solid rgba(246,241,227,.16);border-bottom:1px solid rgba(246,241,227,.16);font-size:18px;line-height:1.65;color:rgba(246,241,227,.82)}" +
  ".bkm-beyond-setup strong{color:var(--butter)}" +
  ".bkm-beyond-feature{margin:54px 0 80px}" +
  ".bkm-beyond-feature-head{display:flex;align-items:end;justify-content:space-between;gap:18px;margin-bottom:16px}" +
  ".bkm-beyond-feature-head h4{margin:0;font-size:clamp(28px,4vw,54px);letter-spacing:-.05em}" +
  ".bkm-beyond-frame{display:grid;grid-template-columns:minmax(190px,320px) 1fr;gap:clamp(24px,5vw,70px);align-items:center;padding:clamp(20px,4vw,46px);border:1px solid rgba(246,241,227,.18);border-radius:12px;background:rgba(246,241,227,.04)}" +
  ".bkm-beyond-frame img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:6px}" +
  ".bkm-beyond-frame h5{margin:0 0 16px;font-size:clamp(30px,5vw,68px);line-height:.9;letter-spacing:-.055em}" +
  ".bkm-beyond-frame p{max-width:44ch;margin:0;font-size:18px;line-height:1.6;color:rgba(246,241,227,.78)}" +
  ".bkm-beyond-controls{display:flex;gap:8px}" +
  ".bkm-beyond-controls button{width:42px;height:42px;border:1px solid rgba(246,241,227,.3);border-radius:50%;background:transparent;color:var(--paper);font:inherit;font-size:20px;cursor:pointer}" +
  ".bkm-beyond-lessons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin-top:70px}" +
  ".bkm-beyond-lesson{padding-top:18px;border-top:1px solid rgba(246,241,227,.16)}" +
  ".bkm-beyond-lesson h5{margin:0 0 10px;font-size:18px;color:var(--paper)}" +
  ".bkm-beyond-lesson p{margin:0;color:rgba(246,241,227,.72);line-height:1.55}" +
  ".bkm-beyond-catalog{margin:80px 0 34px;padding-top:24px;border-top:1px solid rgba(246,241,227,.16)}" +
  ".bkm-beyond-catalog h4{margin:0 0 18px;font-size:clamp(28px,4vw,50px);letter-spacing:-.05em}" +
  ".bkm-beyond-catalog p{margin:0 0 14px;color:rgba(246,241,227,.7);line-height:1.6}" +
  ".bkm-ps5{display:grid;place-items:center;min-height:360px}" +
  ".bkm-ps5 svg{width:min(100%,460px);height:auto;overflow:visible;filter:drop-shadow(0 24px 20px rgba(0,0,0,.38))}" +
  ".bkm-ps5 .bkm-console,.bkm-ps5 .bkm-controller{transform-box:fill-box}" +
  "@media (prefers-reduced-motion:no-preference){.bkm-ps5 .bkm-console{transform-origin:190px 270px;animation:bkm-console-sway 8s ease-in-out infinite}.bkm-ps5 .bkm-controller{transform-origin:330px 250px;animation:bkm-controller-sway 8s ease-in-out infinite}}" +
  "@keyframes bkm-console-sway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}" +
  "@keyframes bkm-controller-sway{0%,100%{transform:rotate(-9deg) translateY(0)}50%{transform:rotate(-5deg) translateY(-8px)}}" +
  ".bkm-beyond-games{margin-top:32px}" +
  ".bkm-beyond-page-title{margin:0;font-size:clamp(48px,8vw,112px);line-height:.84;letter-spacing:-.06em;color:var(--paper)}" +
  ".bkm-beyond-contact h4{margin:0 0 14px;font-size:clamp(25px,3vw,42px);letter-spacing:-.04em}" +
  ".bkm-beyond-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}" +
  ".bkm-game-card{position:relative;display:block;width:100%;padding:0;aspect-ratio:2/3;overflow:hidden;border-radius:8px;background:#181820;border:1px solid rgba(246,241,227,.14);cursor:pointer;text-align:left;color:inherit;transition:transform .3s cubic-bezier(.2,1.4,.4,1),border-color .2s}" +
  ".bkm-game-card:hover{transform:translateY(-5px) scale(1.025);border-color:rgba(246,241,227,.55)}" +
  ".bkm-game-card img{width:100%;height:100%;object-fit:cover;display:block}" +
  ".bkm-game-fallback{position:absolute;inset:0;z-index:0;display:grid;place-items:center;padding:14px;text-align:center;font-weight:800;color:var(--paper);background:linear-gradient(145deg,var(--deep),#15151c)}" +
  ".bkm-game-card img{position:relative;z-index:1}" +
  ".bkm-game-name{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:28px 10px 10px;background:linear-gradient(transparent,rgba(0,0,0,.9));font-size:13px;font-weight:800;color:#fff}" +
  ".bkm-beyond-teaser{margin:20px 0 0;color:rgba(246,241,227,.62);font-size:14px}" +
  ".bkm-beyond-contact{margin-top:clamp(70px,10vw,130px);padding-top:28px;border-top:1px solid rgba(246,241,227,.16)}" +
  ".bkm-beyond-contact p{margin:0 0 20px;color:rgba(246,241,227,.75)}" +
  ".bkm-psn{display:inline-flex;align-items:center;gap:10px;padding:12px 18px;border-radius:999px;background:#003791;color:#fff;text-decoration:none;font-weight:800;box-shadow:0 0 0 rgba(0,55,145,0);transition:transform .2s,box-shadow .2s}" +
  ".bkm-psn:hover{transform:translateY(-2px);box-shadow:0 0 26px rgba(0,55,145,.7)}" +
  ".bkm-game-inline{display:grid;grid-template-columns:minmax(150px,220px) 1fr;gap:clamp(20px,4vw,52px);align-items:center;margin-top:28px;padding:clamp(20px,3vw,34px);border:1px solid rgba(246,241,227,.2);border-radius:12px;background:rgba(246,241,227,.05);animation:bkm-fade .24s both}" +
  ".bkm-game-inline img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:6px}" +
  ".bkm-game-inline h5{margin:0 0 12px;font-size:clamp(26px,4vw,50px);line-height:.92;letter-spacing:-.05em;color:var(--paper)}" +
  ".bkm-game-inline p{max-width:44ch;margin:0;font-size:17px;line-height:1.55;color:rgba(246,241,227,.78)}" +
  ".bkm-col h3{margin:0 0 14px;font-weight:500;color:rgba(246,241,227,.72)}" +
  ".bkm-col ul{margin:0;padding:0;list-style:none;font-size:15px;line-height:1.45;font-weight:600;color:var(--paper)}" +
  ".bkm-col li+li{margin-top:8px}" +
  ".bkm-col small{display:block;font-size:12px;font-weight:400;color:rgba(246,241,227,.66);line-height:1.38;margin-top:2px}" +
  ".bkm-col a{color:inherit;text-decoration:none;word-break:break-word;background:linear-gradient(currentColor,currentColor) 0 100%/0 1.5px no-repeat;transition:background-size .4s}" +
  ".bkm-col a:hover{background-size:100% 1.5px}" +
  ".bkm-star{position:absolute;right:clamp(24px,7vw,108px);top:clamp(74px,10vh,112px);width:clamp(60px,6.5vw,98px);height:auto;transform:rotate(8deg)}" +
  /* index */
  ".bkm-index{position:relative;z-index:4;padding:clamp(96px,13vh,140px) clamp(24px,3.2vw,48px) clamp(80px,14vh,150px)}" +
  ".bkm-group+.bkm-group{margin-top:34px}" +
  ".bkm-ghead{display:flex;align-items:center;justify-content:space-between;padding:0 14px 10px;color:rgba(246,241,227,.72)}" +
  ".bkm-thead,.bkm-row{display:grid;grid-template-columns:1.35fr 1fr .8fr 28px;align-items:center;gap:16px}" +
  ".bkm-thead{padding:0 14px 10px;font-size:14px;font-weight:700;color:rgba(246,241,227,.75);border-bottom:1px solid rgba(246,241,227,.16)}" +
  ".bkm-row{position:relative;width:100%;min-height:46px;padding:8px 14px;border:0;border-bottom:1px solid rgba(246,241,227,.09);border-radius:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}" +
  ".bkm-row::before{content:'';position:absolute;inset:2px 0;border-radius:6px;background:var(--paper);opacity:0;transition:opacity .2s}" +
  "@media (hover:hover){.bkm-row:hover::before{opacity:.07}}" +
  ".bkm-row>span{position:relative;font-size:15px;font-weight:700;letter-spacing:-.01em}" +
  ".bkm-row .bkm-dim{font-weight:500;color:rgba(246,241,227,.74)}" +
  ".bkm-arrow{justify-self:end;opacity:.75}" +
  ".bkm-arrow svg{width:20px;height:20px;display:block}" +
  /* archive */
  ".bkm-arch{position:relative;z-index:4}" +
  ".bkm-arch .bkm-stage::before,.bkm-arch .bkm-stage::after{content:'';position:absolute;left:0;right:0;pointer-events:none;z-index:3;transition:opacity .35s}" +
  ".bkm-arch .bkm-stage::before{top:0;height:110px;background:linear-gradient(to bottom,rgba(12,12,16,.88),rgba(12,12,16,0))}" +
  ".bkm-arch .bkm-stage::after{bottom:0;height:96px;background:linear-gradient(to top,rgba(12,12,16,.92),rgba(12,12,16,0))}" +
  ".bkm-arch[data-mode=preview] .bkm-stage::before,.bkm-arch[data-mode=preview] .bkm-stage::after{opacity:0}" +
  ".bkm-grid{position:absolute;inset:0;transition:opacity .45s cubic-bezier(.2,.8,.2,1),transform .45s cubic-bezier(.2,.8,.2,1)}" +
  ".bkm-arch[data-mode=preview] .bkm-grid{opacity:0;transform:scale(1.35);pointer-events:none}" +
  ".bkm-cell{position:absolute;left:0;top:0;display:grid;place-items:center;padding:0;border:0;background:none;cursor:pointer;will-change:transform}" +
  ".bkm-cell i{display:block;width:76%;background-color:#16161b;background-size:cover;background-position:center;border-radius:6px;transition:transform .35s cubic-bezier(.2,1.5,.4,1)}" +
  "@media (hover:hover){.bkm-cell:hover i{transform:scale(1.16)}}" +
  ".bkm-cell:focus-visible{outline:2px solid var(--pill-bg);outline-offset:-4px}" +
  ".bkm-pv{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transition:opacity .45s cubic-bezier(.2,.8,.2,1),transform .45s cubic-bezier(.2,.8,.2,1)}" +
  ".bkm-arch[data-mode=grid] .bkm-pv{opacity:0;transform:scale(.3);pointer-events:none}" +
  ".bkm-pvbig{position:relative;height:min(60%,80vw);aspect-ratio:1/1;border:0;padding:0;background-size:cover;background-position:center;background-color:#16161b;z-index:2;border-radius:10px;box-shadow:0 24px 60px rgba(0,0,0,.45)}" +
  ".bkm-pvrow{position:absolute;left:0;right:0;top:50%;height:0}" +
  ".bkm-pvrow button{position:absolute;top:0;width:clamp(46px,5.2vw,76px);aspect-ratio:1;margin-top:clamp(-38px,-2.6vw,-23px);padding:0;border:1.5px solid rgba(246,241,227,.18);border-radius:8px;background-size:cover;background-position:center;background-color:#16161b;cursor:pointer;transition:transform .3s cubic-bezier(.2,1.5,.4,1),border-color .2s}" +
  "@media (hover:hover){.bkm-pvrow button:hover{transform:scale(1.15);border-color:rgba(246,241,227,.65)}}" +
  ".bkm-pvcap{position:absolute;left:50%;bottom:clamp(18px,4.5vh,42px);transform:translateX(-50%);display:flex;gap:14px;align-items:center;padding:8px 16px;border-radius:999px;background:var(--paper);color:var(--ink);white-space:nowrap;font-weight:700;z-index:4}" +
  ".bkm-count{position:absolute;right:18px;bottom:18px;z-index:4;color:var(--paper)}" +
  ".bkm-archtitle{position:absolute;left:18px;bottom:16px;z-index:4;color:var(--paper);font-weight:800;font-size:15px;margin:0}" +
  ".bkm-pvcontrols{position:absolute;left:50%;bottom:clamp(68px,10vh,104px);transform:translateX(-50%);display:flex;align-items:center;gap:8px;z-index:5;white-space:nowrap}" +
  ".bkm-archcontrol{min-height:44px;padding:0 14px;border:1px solid rgba(246,241,227,.35);border-radius:999px;background:rgba(12,12,16,.76);color:var(--paper);font:inherit;font-size:13px;font-weight:700;cursor:pointer;backdrop-filter:blur(10px);transition:background .2s,transform .2s}" +
  ".bkm-archcontrol:hover{background:rgba(246,241,227,.14);transform:translateY(-2px)}" +
  ".bkm-archcontrol:focus-visible{outline:2px solid var(--pill-bg);outline-offset:3px}" +
  ".bkm-archcontrol-primary{background:var(--pill-bg);color:var(--pill-fg);border-color:transparent}" +
  ".bkm-gridback{position:absolute;left:50%;bottom:clamp(68px,10vh,104px);z-index:5;transform:translateX(-50%)}" +
  ".bkm-arch[data-mode=grid] .bkm-pvcontrols{display:none}.bkm-arch[data-mode=preview] .bkm-gridback{display:none}" +
  ".bkm-cell{touch-action:pan-y}" +
  /* footer */
  ".bkm-foot{position:relative;z-index:4;padding:clamp(96px,13vh,136px) 18px 24px;color:var(--butter)}" +
  ".bkm-big{margin:0;font-weight:800;font-size:clamp(48px,8.8vw,150px);line-height:.86;letter-spacing:-.05em;color:var(--butter)}" +
  ".bkm-sub{max-width:36ch;margin:clamp(18px,3vh,30px) 0 0;font-size:clamp(16px,1.35vw,20px);font-weight:700;line-height:1.35}" +
  ".bkm-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:clamp(22px,4vh,36px)}" +
  ".bkm-cta{height:54px;padding:0 24px;font-size:16px;gap:12px}" +
  ".bkm-cta.bkm-ghost{background:transparent;color:var(--butter);box-shadow:inset 0 0 0 2px var(--butter)}" +
  ".bkm-cta>span{display:inline-flex;align-items:center;gap:12px;transition:transform .55s cubic-bezier(.2,1.6,.4,1)}" +
  ".bkm-cta[data-near]>span{transition:transform .1s linear}" +
  ".bkm-cta svg{width:16px;height:16px}" +
  ".bkm-fan{position:absolute;right:clamp(34px,7vw,130px);top:clamp(96px,14vh,148px);width:clamp(180px,19vw,280px);aspect-ratio:1;padding:0;border:0;background:none;cursor:pointer}" +
  ".bkm-fan i{position:absolute;inset:0;border-radius:14px;border:3px solid var(--ink);background-color:#16161b;background-size:cover;background-position:center;box-shadow:7px 9px 0 var(--deep);transform:rotate(var(--r));transition:transform .7s cubic-bezier(.2,1.5,.4,1)}" +
  ".bkm-fan:hover i:nth-child(1),.bkm-fan:focus-visible i:nth-child(1){transform:translate(-44%,10%) rotate(-17deg)}" +
  ".bkm-fan:hover i:nth-child(2),.bkm-fan:focus-visible i:nth-child(2){transform:translate(44%,10%) rotate(15deg)}" +
  ".bkm-fan:hover i:nth-child(3),.bkm-fan:focus-visible i:nth-child(3){transform:translateY(-12%) rotate(-2deg)}" +
  ".bkm-fan img{position:absolute;right:-14%;bottom:-16%;width:32%;height:auto;transform:rotate(8deg);transition:transform .7s cubic-bezier(.2,1.5,.4,1);pointer-events:none}" +
  ".bkm-fan:hover img{transform:rotate(-4deg) translate(10%,-20%)}" +
  ".bkm-fan:focus-visible{outline:2px solid var(--pill-bg);outline-offset:8px;border-radius:16px}" +
  ".bkm-strip{display:flex;gap:14px;margin:clamp(42px,7vh,76px) -18px 0;overflow:hidden;padding:8px 0}" +
  ".bkm-strip>div{display:flex;gap:14px;flex:none;animation:bkm-marq 46s linear infinite}" +
  ".bkm-strip i{flex:none;width:clamp(76px,8vw,112px);aspect-ratio:1;border-radius:50%;border:2px solid var(--ink);background-color:#16161b;background-size:cover;background-position:center;transform:rotate(var(--t))}" +
  "@keyframes bkm-marq{to{transform:translateX(calc(-100% - 14px))}}" +
  ".bkm-legal{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-top:clamp(28px,5vh,52px)}" +
  ".bkm-sig{width:clamp(90px,10vw,126px);height:auto;color:var(--butter)}" +
  ".bkm-top{background:none;border:0;padding:0;color:inherit;cursor:pointer;font:inherit}" +
  /* lightbox */
  ".bkm-lb{position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:24px;background:rgba(12,12,16,.88);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:bkm-fade .28s both}" +
  "@keyframes bkm-fade{from{opacity:0}}" +
  ".bkm-lbclose{position:fixed;top:20px;right:20px;z-index:72}" +
  ".bkm-lb figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:14px;max-width:min(560px,90vw)}" +
  ".bkm-lb img{display:block;width:min(460px,80vw,48vh);height:auto;aspect-ratio:1;object-fit:cover;border-radius:10px;background:#16161b;animation:bkm-pop .45s cubic-bezier(.2,1.4,.4,1) both}" +
  "@keyframes bkm-pop{from{transform:scale(.68);opacity:0}}" +
  ".bkm-lbinfo{text-align:center;color:var(--paper);max-width:52ch}" +
  ".bkm-lbtitle{margin:0 0 4px;font-size:20px;font-weight:800;letter-spacing:-.02em;color:var(--paper)}" +
  ".bkm-lbsub{margin:0 0 10px;color:rgba(246,241,227,.68)}" +
  ".bkm-lbinfo p.bkm-lbdesc{margin:0 0 12px;font-size:14px;line-height:1.5;color:rgba(246,241,227,.86)}" +
  ".bkm-lbext{display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border-radius:999px;background:var(--pill-bg);color:var(--pill-fg);font-weight:800;font-size:12px;text-decoration:none}" +
  ".bkm-lb figcaption{display:flex;gap:16px;align-items:center;color:var(--paper);flex-wrap:wrap;justify-content:center}" +
  ".bkm-lbbtn{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1.5px solid rgba(246,241,227,.6);background:rgba(12,12,16,.5);color:var(--paper);cursor:pointer;font:inherit;font-size:18px;transition:border-color .2s,background .2s}" +
  ".bkm-lbbtn:hover{border-color:var(--paper);background:rgba(246,241,227,.12)}" +
  ".bkm-lbbtn:focus-visible{outline:2px solid var(--pill-bg);outline-offset:3px}" +
  ".bkm-contact{position:fixed;inset:0;z-index:75;display:grid;place-items:center;padding:20px;background:rgba(12,12,16,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);animation:bkm-fade .24s both}" +
  ".bkm-contactcard{position:relative;width:min(520px,100%);padding:clamp(24px,5vw,42px);border-radius:24px;background:var(--paper);color:var(--ink);box-shadow:0 24px 80px rgba(0,0,0,.42);animation:bkm-pop .38s cubic-bezier(.2,1.4,.4,1) both}" +
  ".bkm-contactcard h3{margin:0 0 8px;font-size:clamp(30px,5vw,46px);line-height:.95;letter-spacing:-.04em}" +
  ".bkm-contactcard p{margin:0 0 22px;max-width:42ch;font-size:15px;line-height:1.5;opacity:.72}" +
  ".bkm-contactform{display:grid;gap:10px;margin-bottom:18px}" +
  ".bkm-contactform input,.bkm-contactform textarea{width:100%;padding:12px 14px;border:1px solid rgba(12,12,16,.18);border-radius:12px;background:rgba(12,12,16,.05);color:var(--ink);font:inherit;font-size:14px;outline:none}" +
  ".bkm-contactform textarea{min-height:92px;resize:vertical}" +
  ".bkm-contactform input:focus,.bkm-contactform textarea:focus{border-color:var(--ink);box-shadow:0 0 0 3px rgba(12,12,16,.1)}" +
  ".bkm-contactsubmit{width:100%;min-height:48px;border:0;border-radius:999px;background:var(--ink);color:var(--paper);font:inherit;font-weight:800;cursor:pointer;transition:transform .2s,background .2s}" +
  ".bkm-contactsubmit:hover{transform:translateY(-2px);background:var(--deep)}" +
  ".bkm-contactlinks{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
  ".bkm-contactlink{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;padding:0 15px;border-radius:999px;background:var(--ink);color:var(--paper);font:inherit;font-size:13px;font-weight:800;text-decoration:none;transition:transform .2s,background .2s}" +
  ".bkm-contactlink:hover{transform:translateY(-2px);background:var(--deep)}" +
  ".bkm-contactclose{position:absolute;top:14px;right:14px;background:transparent;color:var(--ink);border-color:rgba(12,12,16,.35)}" +
  /* toast + context label */
  ".bkm-toast{position:fixed;left:50%;bottom:24px;z-index:80;transform:translate(-50%,calc(100% + 48px));padding:12px 18px;border-radius:999px;background:var(--pill-bg);color:var(--pill-fg);font-weight:800;font-size:14px;transition:transform .5s cubic-bezier(.2,1.5,.4,1);pointer-events:none;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.35)}" +
  ".bkm-toast[data-on]{transform:translate(-50%,0)}" +
  ".bkm-cursor{display:none;position:fixed;left:0;top:0;z-index:90;pointer-events:none}" +
  ".bkm-clab{position:absolute;left:16px;top:16px;padding:6px 10px;border-radius:999px;background:var(--pill-bg);color:var(--pill-fg);white-space:nowrap;opacity:0;transform:scale(.5);transform-origin:0 0;transition:transform .3s cubic-bezier(.2,1.5,.4,1),opacity .15s;box-shadow:0 4px 12px rgba(0,0,0,.28)}" +
  ".bkm-cursor[data-flipx] .bkm-clab{left:auto;right:16px;transform-origin:100% 0}" +
  ".bkm-cursor[data-flipy] .bkm-clab{top:auto;bottom:16px}" +
  ".bkm-cursor[data-label] .bkm-clab{opacity:1;transform:none}" +
  "@media (hover:hover) and (pointer:fine){.bkm-cursor{display:block}}" +
  ".bkm-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  /* small screens */
  "@media (max-width:900px){.bkm-fan{display:none}.bkm-cols{grid-template-columns:1fr 1fr}.bkm-about{grid-column:1/-1}}" +
  "@media (max-width:1100px){.bkm-nav{grid-template-columns:minmax(120px,1.6fr) repeat(4,minmax(72px,1fr)) 44px;gap:6px}.bkm-pill{padding:0 10px;font-size:15px}.bkm-badge{width:44px}}" +
  "@media (max-width:640px){.bkm-nav{grid-template-columns:minmax(82px,1.45fr) repeat(4,minmax(0,1fr)) 32px;gap:3px;padding:10px 6px 0;overflow:visible}.bkm-pill{height:38px;padding:0 3px;font-size:10px;letter-spacing:-.03em}.bkm-brand{justify-content:center}.bkm-brand small{display:none}.bkm-badge{width:32px}.bkm-badge svg{width:20px;height:20px}.bkm-word{left:10px;right:10px;top:62px}.bkm-copy{display:none}.bkm-box{top:62%}.bkm-cols{grid-template-columns:1fr}.bkm-more-panel{grid-template-columns:1fr;gap:28px;margin-top:42px;padding:22px}.bkm-more-panel h3{max-width:18ch}.bkm-beyond-frame{grid-template-columns:1fr}.bkm-beyond-lessons{grid-template-columns:1fr}.bkm-thead,.bkm-row{grid-template-columns:1fr 90px 20px;padding:8px 6px}.bkm-thead>span:nth-child(2),.bkm-row>span:nth-child(2){display:none}.bkm-legal{flex-direction:column;align-items:flex-start}.bkm-star{display:none}.bkm-pvrow button{width:38px;margin-top:-19px}.bkm-pvcontrols{width:calc(100% - 28px);justify-content:center;gap:6px}.bkm-archcontrol{min-height:48px;padding:0 11px;font-size:12px}.bkm-pvcap{max-width:calc(100% - 28px);overflow:hidden;text-overflow:ellipsis}.bkm-lb{padding:16px}.bkm-lb figure{max-width:100%;max-height:calc(100svh - 32px)}.bkm-lb img{width:min(78vw,34svh);max-height:34svh}.bkm-lbclose{top:10px;right:10px}}" +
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
  "M44 22c-15-6-30 10-30 28 0 14 12 20 25 12M50 14c-2 18-4 36-4 48 4-16 14-24 20-16 3 6 0 14 2 18M72 52c8-2 16-8 14-14-3-6-14-2-14 10 0 10 10 14 18 8M104 18c-2 16-2 32 0 44 2 4 8 4 12 0M94 34c8-2 18-3 24-2M136 42c-8-4-16 4-16 14 0 8 8 10 14 2 2-4 3-10 3-14 0 8 2 14 6 16M150 42l2 18M152 48c4-8 14-8 16 0v12c0 2 4 2 7-1M16 76c48-6 112-10 176-5"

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
  experience = [],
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
  const [base, setBase] = useState(240)
  const [lb, setLb] = useState<number>(-1)
  const [theme, setTheme] = useState(0)
  const [mode, setMode] = useState("preview")
  const [focus, setFocus] = useState(0)
  const [toast, setToast] = useState({ text: "", on: false })
  const [contactOpen, setContactOpen] = useState(false)
  const [beyondCodeOpen, setBeyondCodeOpen] = useState(false)
  const [selectedBeyondGame, setSelectedBeyondGame] = useState<(typeof BEYOND_CODE_GAMES)[number] | null>(null)
  const [beyondFeaturedIndex, setBeyondFeaturedIndex] = useState(0)
  const toastTimer = useRef(0)
  const boxIdleTimer = useRef(0)

  useEffect(() => {
    if (!beyondCodeOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [beyondCodeOpen])

  // Build an interactive Archive of project frames, development tools and credentials.
  const wallItems: WallItem[] = useMemo(() => {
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
      ...[
        ["Codex", "OpenAI · AI coding agent", "CX", "#111827"],
        ["Claude", "Anthropic · AI assistant", "CL", "#c66b45"],
        ["Claude Code", "Anthropic · Coding assistant", "CC", "#a34f34"],
        ["Vercel", "Deployment · Web platform", "V", "#171717"],
        ["GitHub", "Code hosting · Collaboration", "GH", "#24292f"],
        ["Gemini", "Google · AI assistant", "G", "#527cf5"],
      ].map(([tool, category, mark, color]) => ({
        key: "tool_" + tool.toLowerCase().replace(/[^a-z0-9]/g, ""),
        title: tool,
        subtitle: category,
        src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#101014"/></linearGradient></defs><rect width="360" height="360" rx="32" fill="url(#g)"/><circle cx="288" cy="70" r="92" fill="#fff" opacity=".08"/><circle cx="54" cy="324" r="116" fill="#fff" opacity=".06"/><text x="28" y="74" fill="#fff" opacity=".72" font-family="Arial,sans-serif" font-size="17" letter-spacing="4">TOOLKIT / 2026</text><text x="28" y="210" fill="#fff" font-family="Arial,sans-serif" font-size="${tool.length > 9 ? 34 : 42}" font-weight="700">${tool}</text><rect x="28" y="244" width="70" height="70" rx="20" fill="#fff" opacity=".16"/><text x="63" y="291" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="26" font-weight="700">${mark}</text><text x="116" y="286" fill="#fff" opacity=".86" font-family="Arial,sans-serif" font-size="16">${category.split(" · ")[0]}</text></svg>`)}`,
        summary: `${tool} is part of the AI and developer-tools landscape I’m exploring alongside my project work.`,
      } as WallItem)),
      ...links.map((link, index) => {
        const label = link.label || "Social link"
        const mark = label.slice(0, 2).toUpperCase()
        const color = label.toLowerCase().includes("linkedin") ? "#0a66c2" : label.toLowerCase().includes("reddit") ? "#ff4500" : "#24292f"
        return {
          key: "social_" + index + "_" + label.toLowerCase().replace(/[^a-z0-9]/g, ""),
          title: label,
          subtitle: "Connect · Social profile",
          src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360"><rect width="360" height="360" rx="32" fill="${color}"/><circle cx="300" cy="58" r="96" fill="#fff" opacity=".12"/><text x="28" y="76" fill="#fff" opacity=".74" font-family="Arial,sans-serif" font-size="17" letter-spacing="4">CONNECT / 2026</text><text x="28" y="218" fill="#fff" font-family="Arial,sans-serif" font-size="42" font-weight="700">${label}</text><rect x="28" y="250" width="66" height="66" rx="18" fill="#fff" opacity=".18"/><text x="61" y="294" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="25" font-weight="700">${mark}</text></svg>`)}`,
          summary: `Connect with Chetan on ${label}.`,
          href: link.href,
        }
      }),
    ]
    for (const c of cards) items.push(c)
    return items
  }, [projects, links])

  const projectRows = useMemo(
    () =>
      projects.map((p, i) => ({
        name: p.name,
        meta: p.kind || p.tag || "Project",
        year: p.year || year,
        lbIndex: i * 3 < wallItems.length ? i * 3 : 0,
      })),
    [projects, wallItems.length, year],
  )

  const certRows = useMemo(
    () =>
      certifications.map((c, i) => ({
        name: c.title,
        meta: c.issuer || "Certification",
        year: c.issued || "Coursework",
        lbIndex: wallItems.length + i,
      })),
    [certifications, wallItems.length],
  )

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
      src: certCardUri(c, i),
      summary: c.issuer ? `Completed ${c.title} through ${c.issuer}.` : undefined,
    }))
    return [...wall, ...certs]
  }, [wallItems, certifications])

  const s = useRef({
    W: 0,
    H: 0,
    base: 240,
    off: {} as Record<string, number>,
    len: {} as Record<string, number>,
    wordX: 0,
    wordW: 1,
    centres: WORD.map(() => 0),
    hs: WORD.map(() => 240),
    tg: WORD.map(() => 240),
    cells: [] as El[],
    imgs: [] as El[],
    fine: false,
    still: false,
    lowPower: false,
    frameInterval: 16.67,
    ready: false,
    top: 0,
    left: 0,
    last: 0,
    clock: 0,
    px: -1,
    py: -1,
    over: false,
    overNav: false,
    touching: false,
    label: "",
    rx: 0,
    ry: 0,
    spin: 0,
    boxPointer: -1,
    boxStartX: 0,
    boxStartY: 0,
    boxOriginRx: 0,
    boxOriginRy: 0,
    boxInteracted: false,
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
  const clearCursorLabel = () => {
    s.current.label = ""
    flag(cursorRef.current, "data-label", false)
  }
  const openLightbox = (index: number) => {
    clearCursorLabel()
    setLb(index)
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
      const nav = window.navigator as Navigator & { deviceMemory?: number }
      s.current.lowPower = (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2)
      const display = window.screen as Screen & { frameRate?: number }
      const refresh = display.frameRate && display.frameRate > 0 ? display.frameRate : 0
      // Unknown refresh rate means no cap: requestAnimationFrame will follow the display natively.
      s.current.frameInterval = s.current.lowPower ? 33.33 : refresh > 0 ? 1000 / refresh : 0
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
    if (st.last && st.frameInterval > 0 && dt < st.frameInterval - 0.5) {
      schedule()
      return
    }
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
      const pointing = ((st.over && st.fine && !st.overNav) || st.touching) && st.py >= 0 && st.py <= H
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
      if (!st.still && !st.boxInteracted && st.boxPointer < 0) {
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
            cell.setAttribute("aria-label", "Open " + (item?.title || "archive frame"))
          }
        }
      const total = Math.max(1, wall.length)
      const currentNum = Math.max(1, Math.min(total, Math.round(lerp(1, total, p))))
      const txt = "Frame " + ("000" + currentNum).slice(-4) + " / " + ("000" + total).slice(-4)
      if (e.count && e.count.textContent !== txt) e.count.textContent = txt
    }

    if (st.fine && st.over) {
      put(cursorRef.current, "transform", "translate3d(" + f(st.px) + "px," + f(st.py) + "px,0)")
      flag(cursorRef.current, "data-flipx", st.px > W - 150)
      flag(cursorRef.current, "data-flipy", st.py > H - 64)
    }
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
    st.overNav = !!(t.closest && t.closest(".bkm-nav"))
    const hit = t.closest ? (t.closest("[data-cursor]") as HTMLElement | null) : null
    const label = lb < 0 && hit ? hit.getAttribute("data-cursor") || "" : ""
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
    st.overNav = false
    clearCursorLabel()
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

  // ---- rotate the carton through a full turn with pointer or keyboard input
  const boxDown = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (!ev.isPrimary || (ev.pointerType === "mouse" && ev.button !== 0)) return
    ev.preventDefault()
    const st = s.current
    st.boxPointer = ev.pointerId
    st.boxStartX = ev.clientX
    st.boxStartY = ev.clientY
    st.boxOriginRx = st.rx
    st.boxOriginRy = st.ry
    ev.currentTarget.setAttribute("data-dragging", "")
    ev.currentTarget.setPointerCapture(ev.pointerId)
  }
  const boxMove = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const st = s.current
    if (st.boxPointer !== ev.pointerId) return
    st.boxInteracted = true
    st.rx = st.boxOriginRx - (ev.clientY - st.boxStartY) * 0.7
    st.ry = st.boxOriginRy + (ev.clientX - st.boxStartX) * 0.7
    schedule()
  }
  const boxUp = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const st = s.current
    if (st.boxPointer !== ev.pointerId) return
    st.boxPointer = -1
    ev.currentTarget.removeAttribute("data-dragging")
    window.clearTimeout(boxIdleTimer.current)
    boxIdleTimer.current = window.setTimeout(() => {
      s.current.boxInteracted = false
      schedule()
    }, 180)
  }
  const boxKey = (ev: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = ev.shiftKey ? 24 : 8
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home"].includes(ev.key)) return
    ev.preventDefault()
    s.current.boxInteracted = true
    if (ev.key === "Home") {
      s.current.rx = 0
      s.current.ry = 0
    } else {
      s.current.rx += ev.key === "ArrowUp" ? step : ev.key === "ArrowDown" ? -step : 0
      s.current.ry += ev.key === "ArrowRight" ? step : ev.key === "ArrowLeft" ? -step : 0
    }
    window.clearTimeout(boxIdleTimer.current)
    boxIdleTimer.current = window.setTimeout(() => {
      s.current.boxInteracted = false
      schedule()
    }, 180)
    schedule()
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
    const k = Number(ev.currentTarget.getAttribute("data-k") || 0) % wallItems.length
    setFocus(k)
    openLightbox(k)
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

  // ---- nav: jump to a section cleanly (Archive opens in Preview mode at start of track)
  const jump = (k: string) => {
    const st = s.current
    const root = rootRef.current
    if (!root) return
    const y = window.scrollY + root.getBoundingClientRect().top + (st.off[k] || 0)
    window.scrollTo({ top: y, behavior: st.still ? "auto" : "smooth" })
  }
  const browseArchive = () => {
    const st = s.current
    const root = rootRef.current
    if (!root) return
    st.mode = "grid"
    st.lastP = 1
    setMode("grid")
    const travel = Math.max(0, (st.len.archive || window.innerHeight * TRACK.archive) - st.H)
    const y = window.scrollY + root.getBoundingClientRect().top + (st.off.archive || 0) + travel * 0.2
    window.scrollTo({ top: y, behavior: st.still ? "auto" : "smooth" })
    schedule()
  }
  const showFeatured = () => jump("archive")
  const stepFocus = (delta: number) => setFocus((i) => (i + delta + wallItems.length) % wallItems.length)
  const copyEmail = () => {
    const done = () => say("Copied. Looking forward to connecting!")
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, () => say(email))
    else say(email)
  }
  const openContact = () => setContactOpen(true)
  const submitContact = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    const data = new FormData(ev.currentTarget)
    const subject = String(data.get("subject") || "Portfolio contact")
    const message = [
      "Name: " + String(data.get("name") || ""),
      "Email: " + String(data.get("contactEmail") || ""),
      "",
      String(data.get("message") || ""),
    ].join("\n")
    const mailto = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(message)
    window.location.href = mailto
    setContactOpen(false)
  }
  const rotate = () => {
    const n = nextTheme(theme)
    setTheme(n)
    say(THEMES[n].name + ".")
  }

  const vbh = vbH(base)
  const th = THEMES[theme]
  const vars = {
    "--blue": th.bg,
    "--butter": th.fg,
    "--deep": th.deep,
    "--pill-bg": th.pillBg,
    "--pill-fg": th.pillFg,
  } as Record<string, string>
  BOX_KEYS.forEach((k, i) => {
    vars["--bk-" + k] = `url("${CARTON_ART[i]}")`
  })
  for (const w of wallItems) {
    vars["--bk-" + w.key] = `url("${w.src}")`
  }
  const rootStyle = { ...vars, ...style } as CSSProperties
  const stage = { height } as CSSProperties

  const projectFrames = wallItems.slice(0, Math.max(1, projects.length * 3))
  const row = (n: number, from: number) => Array.from({ length: n }, (_, j) => (from + j * 5) % projectFrames.length)
  const safeFocus = focus % projectFrames.length
  const focusedItem = projectFrames[safeFocus] || projectFrames[0]

  const primaryLink = links[0] || { label: "GitHub", href: "https://github.com/chetanvenugopala" }
  const primaryAction: Action = { label: `Open ${primaryLink.label} ↗`, href: primaryLink.href }
  const beyondFeaturedGame = BEYOND_CODE_GAMES[beyondFeaturedIndex] || BEYOND_CODE_GAMES[0]

  const aboutParagraphs = [
    bio ? stripMarks(bio) : "I’m Chetan Venugopala, a Computer Science student at CMR University in Bengaluru.",
    skillsIntro || "I enjoy building across software, AI, data analytics and connected hardware prototypes.",
    facts.length ? facts.map((x) => x.text).join(" · ") + "." : "Always learning, building, and exploring.",
  ]

  const stackItems = tools.length
    ? [
        ...tools.map((t) => ({ name: t.name, note: t.note })),
        {
          name: "Focus areas",
          note: skills.filter((sk) => !tools.some((t) => t.name.toLowerCase() === sk.toLowerCase())).slice(0, 5).join(" · "),
        },
      ]
    : skills.slice(0, 7).map((sk) => ({ name: sk, note: undefined }))

  // Featured projects for the 3-card fan: Classmark, PaceFuel, ClassVitals
  const fanKeys = [wallItems[3]?.key || wallItems[0].key, wallItems[6]?.key || wallItems[0].key, wallItems[0].key]
  const activeLb = lb >= 0 ? lightboxItems[lb] : null
  const hCrossbarY = T / 2 + (base - T) * 0.48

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
          <button
            type="button"
            className="bkm-pill bkm-brand"
            data-magnet=""
            aria-label={(title || "Chetan").toUpperCase() + ", back to top"}
            onClick={() => jump("hero")}
          >
            <span>{(title || "Chetan").toUpperCase()}</span>
            <small>©{year}</small>
          </button>
          {[
            ["studio", "About"],
            ["index", "Index"],
            ["archive", "Archive"],
          ].map(([k, label]) => (
            <button key={k} type="button" className="bkm-pill bkm-link" data-magnet="" aria-label={label} onClick={() => jump(k)}>
              {roll(label)}
            </button>
          ))}
          <button
            type="button"
            className="bkm-pill bkm-link bkm-more-tab"
            data-magnet=""
            aria-expanded={beyondCodeOpen}
            aria-controls="bkm-beyond-code"
            onClick={() => {
              setBeyondCodeOpen(true)
            }}
          >
            {roll("Beyond Code")}
          </button>
          <button
            type="button"
            className="bkm-pill bkm-badge"
            data-cursor={"Theme: " + th.name}
            aria-label={"Change colours (now " + th.name + ")"}
            onClick={rotate}
          >
            <svg viewBox="0 0 30 30" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <ellipse key={k} cx="15" cy="8.6" rx="3.6" ry="6" fill="currentColor" transform={"rotate(" + k * 60 + " 15 15)"} opacity={k % 2 ? 0.55 : 1} />
              ))}
              <circle cx="15" cy="15" r="3.4" fill="var(--pill-bg)" stroke="currentColor" strokeWidth="1.6" />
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
              {/* blob sits right on top of H's crossbar */}
              <g transform={"translate(" + (cellMid(1) - 25) + " " + f(hCrossbarY - T / 2 - 44) + ")"}>
                <g className="bkm-perch bkm-hit" data-cursor="Boop" onClick={boing}>
                  <image href={STICKERS.s0} width={50} height={54} preserveAspectRatio="xMidYMid meet" />
                </g>
              </g>
              {/* aubergine peeks out from behind C's inner vertical spine */}
              <image
                href={STICKERS.s2}
                x={cellX(0) + T - 6}
                y={base * 0.34}
                width={44}
                height={67}
                preserveAspectRatio="xMidYMid meet"
              />
              {/* Gerald rides the bottom of the T */}
              <g ref={reg("gerald")} transform={"translate(" + cellMid(3) + " " + (base - 2) + ")"}>
                <g className="bkm-hit" role="button" tabIndex={0} aria-label="Poke Gerald" data-cursor="Poke" onClick={poke} onKeyDown={pokeKey}>
                  <image href={STICKERS.s1} x={-40} y={-9} width={80} height={100} preserveAspectRatio="xMidYMid meet" />
                </g>
              </g>
            </svg>
          </div>

          <div ref={reg("box")} className="bkm-box" role="group" tabIndex={0} aria-label="Interactive project pack. Drag to rotate it; use arrow keys to rotate it." onPointerDown={boxDown} onPointerMove={boxMove} onPointerUp={boxUp} onPointerCancel={boxUp} onKeyDown={boxKey}>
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
            {experience.length ? (
              <div className="bkm-experience">
                <h3 className="bkm-mono">( Work Experience )</h3>
                {experience.map((item) => (
                  <article key={item.title + item.period} className="bkm-experience-item">
                    <div className="bkm-experience-head">
                      <strong>{item.title}</strong>
                      {item.period ? <span>{item.period}</span> : null}
                    </div>
                    {item.company ? <small>{item.company}</small> : null}
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            ) : null}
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
            </ul>
          </div>
          <div className="bkm-col">
            <h3 className="bkm-mono">( Education )</h3>
            <ul>
              {education.map((ed) => (
                <li key={ed.title}>
                  {ed.place || ed.title}
                  <small>
                    {[ed.place ? ed.title : "Primary & Middle School", ed.period].filter(Boolean).join(" · ")}
                  </small>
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

      {beyondCodeOpen ? (
        <div id="bkm-beyond-code" className="bkm-beyond" role="dialog" aria-modal="true" aria-labelledby="bkm-beyond-title">
          <header className="bkm-beyond-head">
            <h2 id="bkm-beyond-title" className="bkm-beyond-title">Beyond Code</h2>
            <button type="button" className="bkm-beyond-back" onClick={() => setBeyondCodeOpen(false)}>Back to portfolio</button>
          </header>
          <main className="bkm-beyond-body">
            <section className="bkm-beyond-games" aria-labelledby="bkm-beyond-games-title">
              <div className="bkm-beyond-hero" aria-label="Chetan and his PlayStation setup">
                <div>
                  <p className="bkm-mono bkm-beyond-kicker">( A personal archive )</p>
                  <h3>Beyond code.</h3>
                  <p className="bkm-beyond-intro">Gaming lives in the hours that are already free — it never takes the place of my work or studies. When I have time to spare, this is what I choose to do with it.</p>
                </div>
                <div className="bkm-ps5" aria-label="Illustration of a PS5 Slim and DualSense controller">
                  <svg viewBox="0 0 500 380" role="img" aria-hidden="true">
                    <g className="bkm-console">
                      <path d="M145 38c-20 12-29 34-29 66v184c0 25 14 40 37 44l49 9V88c0-32-18-55-57-50Z" fill="#f4f1e8" stroke="#11131b" strokeWidth="6"/>
                      <path d="M355 38c20 12 29 34 29 66v184c0 25-14 40-37 44l-49 9V88c0-32 18-55 57-50Z" fill="#d4d4d8" stroke="#11131b" strokeWidth="6"/>
                      <path d="M192 48c36 13 80 13 116 0v280c-36 12-80 12-116 0Z" fill="#171920" stroke="#0b0c11" strokeWidth="5"/>
                      <path d="M197 72c34 11 72 11 106 0" fill="none" stroke="#657cff" strokeWidth="5" opacity=".9"/>
                      <path d="M206 328h88" stroke="#0b0c11" strokeWidth="10" strokeLinecap="round"/>
                    </g>
                    <g className="bkm-controller">
                      <path d="M235 278c-8-31 10-53 41-53h108c31 0 49 22 41 53l-9 33c-4 14-20 19-31 9l-29-27h-67l-29 27c-11 10-27 5-31-9Z" fill="#f4f1e8" stroke="#11131b" strokeWidth="6"/>
                      <path d="M278 251h31M293 236v31" stroke="#151821" strokeWidth="6" strokeLinecap="round"/><circle cx="335" cy="267" r="14" fill="#181b24"/><circle cx="395" cy="267" r="14" fill="#181b24"/>
                      <circle cx="418" cy="254" r="5" fill="#304bbd"/><circle cx="431" cy="267" r="5" fill="#d94a5c"/><circle cx="418" cy="280" r="5" fill="#5ba36c"/><circle cx="405" cy="267" r="5" fill="#d5ae48"/>
                    </g>
                  </svg>
                </div>
              </div>
              <p className="bkm-mono bkm-beyond-kicker">( A personal archive )</p>
              <h3 id="bkm-beyond-games-title" className="bkm-beyond-page-title">Beyond code.</h3>
              <p className="bkm-beyond-intro">I started gaming on my phone as a small escape from the physical noise of everyday life. In <strong>May 2025</strong>, I moved to a <strong>PS5 Slim with 1TB of storage</strong>, and that escape became a deeper interest in systems, feedback loops, timing and the small decisions that can change an entire experience.</p>
              <p className="bkm-beyond-setup">I usually play in <strong>4K</strong> on a 75-inch Samsung <strong>QLED</strong> TV. We chose QLED for its strong colour and contrast over long sessions, without the long-term concerns that made OLED less appealing to us. For competitive games I switch to <strong>2K</strong>; for demanding games such as GTA VI, I use <strong>1080p</strong> when I want a longer session. The way I play reflects the way I build: curious about systems, attentive to detail, and always looking for the small choice that changes what comes next.</p>
              <section className="bkm-beyond-feature" aria-labelledby="bkm-beyond-feature-title">
                <div className="bkm-beyond-feature-head">
                  <h4 id="bkm-beyond-feature-title">Featured frame</h4>
                  <div className="bkm-beyond-controls">
                    <button type="button" aria-label="Previous featured game" onClick={() => setBeyondFeaturedIndex((i) => (i - 1 + BEYOND_CODE_GAMES.length) % BEYOND_CODE_GAMES.length)}>←</button>
                    <button type="button" aria-label="Next featured game" onClick={() => setBeyondFeaturedIndex((i) => (i + 1) % BEYOND_CODE_GAMES.length)}>→</button>
                  </div>
                </div>
                <article className="bkm-beyond-frame">
                  <img src={beyondFeaturedGame.cover} alt={beyondFeaturedGame.title + " cover"} />
                  <div>
                    <p className="bkm-mono bkm-beyond-kicker">( Frame {String(beyondFeaturedIndex + 1).padStart(2, "0")} / {BEYOND_CODE_GAMES.length} )</p>
                    <h5>{beyondFeaturedGame.title}</h5>
                    <p>{beyondFeaturedGame.learned}</p>
                  </div>
                </article>
              </section>
              <div className="bkm-beyond-lessons">
                {[
                  ["Action & Adventure", "Sekiro taught me that progress is usually pattern recognition in disguise. You keep observing, testing, failing and adjusting until the system finally makes sense."],
                  ["Open World", "Red Dead Redemption 2 and Cyberpunk 2077 made me appreciate worlds that reward curiosity. The best details are the ones you discover when nobody is asking you to look."],
                  ["Horror & Thriller", "Resident Evil 2 and Alan Wake II taught me to stay calm with incomplete information. Pressure makes prioritisation visible."],
                  ["Racing & Sports", "Gran Turismo, F1 and cricket games remind me that mastery is incremental. The small improvement is the real win."],
                  ["Co-op & Multiplayer", "It Takes Two made cooperation feel like a design language. A good shared experience gives both people something meaningful to do."],
                  ["Indie & Unique", "Hollow Knight showed me that a world does not need to explain itself immediately. Curiosity and persistence can be their own reward."],
                ].map(([title, text]) => (
                  <article key={title} className="bkm-beyond-lesson"><h5>{title}</h5><p>{text}</p></article>
                ))}
              </div>
              <section className="bkm-beyond-catalog" aria-labelledby="bkm-beyond-catalog-title">
                <h4 id="bkm-beyond-catalog-title">The wider list.</h4>
                <p><strong>Action &amp; Adventure:</strong> Marvel’s Spider-Man, Spider-Man: Miles Morales, God of War III Remastered, Bloodborne, Ghost of Yōtei, Uncharted, Ratchet &amp; Clank, Mafia: Definitive Edition.</p>
                <p><strong>Open World:</strong> Red Dead Redemption, Red Dead Redemption 2, Grand Theft Auto V, Grand Theft Auto VI, Cyberpunk 2077, The Last of Us Part II, Where Winds Meet.</p>
                <p><strong>Horror &amp; Thriller:</strong> Resident Evil 2, Silent Hill 2, Alan Wake II, Alan Wake Remastered, The Outlast Trials.</p>
                <p><strong>Fighting:</strong> Mortal Kombat 11, Mortal Kombat 1, Injustice 2.</p>
                <p><strong>Racing &amp; Sports:</strong> Gran Turismo 7, F1 25, F1 24, Assetto Corsa Competizione, MotoGP 25, MotoGP 14, Ride 5, Test Drive Unlimited Solar Crown, Rocket League, EA Sports FC 26, EA Sports FC 25, eFootball, NBA 2K25, Cricket 26, Cricket 24.</p>
                <p><strong>Co-op &amp; Multiplayer:</strong> It Takes Two, A Way Out, Fortnite, Monopoly.</p>
                <p><strong>Indie &amp; Unique:</strong> Hollow Knight: Voidheart Edition.</p>
              </section>
              <div className="bkm-beyond-grid">
                {BEYOND_CODE_GAMES.map((game) => (
                  <button key={game.title} type="button" className="bkm-game-card" onClick={() => setSelectedBeyondGame(game)} aria-label={"Open " + game.title + " details"}>
                    <div className="bkm-game-fallback">{game.title}</div>
                    <img src={game.cover} alt={game.title + " cover"} loading="lazy" onError={(event) => { event.currentTarget.style.display = "none" }} />
                    <div className="bkm-game-name">{game.title}</div>
                  </button>
                ))}
              </div>
              {selectedBeyondGame ? (
                <article className="bkm-game-inline" aria-live="polite">
                  <img src={selectedBeyondGame.cover} alt={selectedBeyondGame.title + " cover"} />
                  <div>
                    <p className="bkm-mono bkm-beyond-kicker">( What stayed with me )</p>
                    <h5>{selectedBeyondGame.title}</h5>
                    <p>{selectedBeyondGame.learned}</p>
                  </div>
                </article>
              ) : null}
              <p className="bkm-beyond-teaser">…and 38 more worlds explored. The list never really stops growing.</p>
            </section>
            <section className="bkm-beyond-contact" aria-labelledby="bkm-beyond-contact-title">
              <h4 id="bkm-beyond-contact-title">Find me as a gamer.</h4>
              <p>Want to squad up or just check out my stats?</p>
              <a className="bkm-psn" href="https://profile.playstation.com/Weeber_143" target="_blank" rel="noopener noreferrer">○ <span>Weeber_143 on PSN ↗</span></a>
            </section>
          </main>
        </div>
      ) : null}

      {/* 3 · index */}
      <section ref={reg("index")} className="bkm-index bkm-stars" aria-labelledby="bkm-index">
        <h2 id="bkm-index" className="bkm-h2">
          Index<sup>( projects &amp; certs )</sup>
        </h2>

        <div className="bkm-group">
          <div className="bkm-ghead bkm-mono">
            <span>( 01 · Selected Projects )</span>
            <span>{projectRows.length} builds</span>
          </div>
          <div className="bkm-thead" aria-hidden="true">
            <span>Project</span>
            <span>Stack</span>
            <span>Year</span>
            <span />
          </div>
          <div role="list">
            {projectRows.map((rowItem) => (
              <button
                key={rowItem.name}
                type="button"
                role="listitem"
                className="bkm-row"
                data-cursor="Open"
                onClick={() => openLightbox(rowItem.lbIndex)}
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
        </div>

        {certRows.length > 0 && (
          <div className="bkm-group">
            <div className="bkm-ghead bkm-mono">
              <span>( 02 · Certifications )</span>
              <span>{certRows.length} credentials</span>
            </div>
            <div className="bkm-thead" aria-hidden="true">
              <span>Course</span>
              <span>Issuer</span>
              <span>Issued</span>
              <span />
            </div>
            <div role="list">
              {certRows.map((rowItem) => (
                <button
                  key={rowItem.name}
                  type="button"
                  role="listitem"
                  className="bkm-row"
                  data-cursor="Open"
                  onClick={() => openLightbox(rowItem.lbIndex)}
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
          </div>
        )}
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
                aria-label="Open archive frame"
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
                  aria-label={"Show " + projectFrames[k].title}
                  data-cursor="Show"
                  style={{ ...bg(projectFrames[k].key), right: "calc(50% + min(30vh, 40vw) * .6 + " + (4 + j * 11) + "vw)" }}
                  onClick={() => setFocus(k)}
                  tabIndex={mode === "preview" ? 0 : -1}
                />
              ))}
              {row(3, safeFocus + 3).map((k, j) => (
                <button
                  key={"r" + j}
                  type="button"
                  aria-label={"Show " + projectFrames[k].title}
                  data-cursor="Show"
                  style={{ ...bg(projectFrames[k].key), left: "calc(50% + min(30vh, 40vw) * .6 + " + (4 + j * 11) + "vw)" }}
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
              onClick={() => openLightbox(safeFocus)}
            />
            <span className="bkm-pvcap bkm-mono">{focusedItem.title}</span>
            <div className="bkm-pvcontrols" aria-label="Archive controls">
              <button type="button" className="bkm-archcontrol" aria-label="Previous frame" onClick={() => stepFocus(-1)}>←</button>
              <button type="button" className="bkm-archcontrol" onClick={() => openLightbox(safeFocus)}>Open frame</button>
              <button type="button" className="bkm-archcontrol" aria-label="Next frame" onClick={() => stepFocus(1)}>→</button>
              <button type="button" className="bkm-archcontrol bkm-archcontrol-primary" onClick={browseArchive}>Explore all</button>
            </div>
          </div>
          <button type="button" className="bkm-archcontrol bkm-gridback" onClick={showFeatured}>← Featured frame</button>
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
        <button type="button" className="bkm-fan" data-cursor="Fan out" aria-label="Open featured project cards" onClick={() => openLightbox(0)}>
          <i style={{ ...bg(fanKeys[0]), "--r": "-11deg" } as CSSProperties} />
          <i style={{ ...bg(fanKeys[1]), "--r": "9deg" } as CSSProperties} />
          <i style={{ ...bg(fanKeys[2]), "--r": "-2deg" } as CSSProperties} />
          <img src={STICKERS.s2} alt="" width={196} height={300} />
        </button>
        <p className="bkm-sub">
          {letter ? letter.split("\n\n").slice(-1)[0] : "Always learning, building and exploring new ideas in software, AI and connected technology."}
        </p>
        <div className="bkm-ctas">
          <button type="button" className="bkm-pill bkm-cta" data-magnet="" data-cursor="Contact" onClick={openContact}>
            <span>Contact me <span aria-hidden="true">↗</span></span>
          </button>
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
          <button type="button" className="bkm-lbbtn bkm-lbclose" aria-label="Close modal" onClick={() => setLb(-1)}>
            ×
          </button>
          <figure onClick={(e) => e.stopPropagation()}>
            <img key={lb} src={activeLb.src} alt={activeLb.title} width={460} height={460} />
            <div className="bkm-lbinfo">
              <h3 className="bkm-lbtitle">{activeLb.title}</h3>
              {activeLb.subtitle && <div className="bkm-lbsub bkm-mono">{activeLb.subtitle}</div>}
              {activeLb.summary && <p className="bkm-lbdesc">{activeLb.summary}</p>}
              {activeLb.href && (
                <a className="bkm-lbext bkm-mono" href={activeLb.href} target="_blank" rel="noreferrer">
                  View on GitHub ↗
                </a>
              )}
            </div>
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
                {lb + 1} / {lightboxItems.length}
              </span>
              <button type="button" className="bkm-lbbtn" aria-label="Next" onClick={() => setLb((i) => (i + 1) % lightboxItems.length)}>
                →
              </button>
            </figcaption>
          </figure>
        </div>
      )}

      {contactOpen && <ContactModal email={email} links={links} onClose={() => setContactOpen(false)} onCopy={copyEmail} onSubmit={submitContact} />}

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
