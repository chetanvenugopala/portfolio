// Pure geometry, easing, physics, and theme definitions (no React, no DOM).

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
export const STRETCH = 1.48
export const NEAR = 0.139
export const FAR = 0.462
export const TAU_LETTER = 105
export const baseFor = (H: number, scale: number) =>
  scale > 0 ? Math.min(245, Math.max(120, Math.round((0.31 * H) / scale))) : 220
export const vbH = (base: number) => Math.ceil(base * STRETCH + 96)
export const pullAt = (d: number, W: number) => (W > 0 ? clamp01((FAR * W - Math.abs(d)) / ((FAR - NEAR) * W)) : 0)

export const f = (n: number) => (Math.round(n * 10) / 10).toString()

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

export const SIG_CHETAN =
  "M44 22c-15-6-30 10-30 28 0 14 12 20 25 12M50 14c-2 18-4 36-4 48 4-16 14-24 20-16 3 6 0 14 2 18M72 52c8-2 16-8 14-14-3-6-14-2-14 10 0 10 10 14 18 8M104 18c-2 16-2 32 0 44 2 4 8 4 12 0M94 34c8-2 18-3 24-2M136 42c-8-4-16 4-16 14 0 8 8 10 14 2 2-4 3-10 3-14 0 8 2 14 6 16M150 42l2 18M152 48c4-8 14-8 16 0v12c0 2 4 2 7-1M16 76c48-6 112-10 176-5"

export const stripMarks = (s: string) => s.replace(/\*([^*]+)\*/g, "$1").replace(/\[([^\]]+)\]/g, "$1")
