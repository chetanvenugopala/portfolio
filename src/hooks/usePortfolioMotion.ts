import {
  useEffect,
  useMemo,
  useRef,
  type Dispatch,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  type SetStateAction,
} from "react"
import {
  CELLS,
  GRID_AT,
  ROW,
  SPIN,
  TAU_LETTER,
  TAU_LOOK,
  TRACK,
  WORD,
  approach,
  baseFor,
  cellKind,
  cellMid,
  cellX,
  f,
  glyph,
  gridPanAt,
  lerp,
  letsGo,
  lookAt,
  pendulum,
  pitchFor,
  progressFrom,
  stageTopAt,
  stretchTargets,
  wrap,
} from "../lib/bunkum-engine"
import type { El, WallItem } from "../types/portfolio"

const SHAPES = ["1/1", "4/5", "5/4", "1/1", "3/4", "4/3"]
const POOL_C = 16
const POOL_R = 10

type UsePortfolioMotionArgs = {
  rootRef: RefObject<HTMLDivElement | null>
  probeRef: RefObject<HTMLDivElement | null>
  cursorRef: RefObject<HTMLDivElement | null>
  labelRef: RefObject<HTMLSpanElement | null>
  wallItems: WallItem[]
  projectCount: number
  mode: string
  lightboxIndex: number
  modalOpen: boolean
  setBase: Dispatch<SetStateAction<number>>
  setMode: Dispatch<SetStateAction<string>>
  setFocus: Dispatch<SetStateAction<number>>
  openLightbox: (index: number) => void
  say: (text: string) => void
}

export function usePortfolioMotion({
  rootRef,
  probeRef,
  cursorRef,
  labelRef,
  wallItems,
  projectCount,
  mode,
  lightboxIndex,
  modalOpen,
  setBase,
  setMode,
  setFocus,
  openLightbox,
  say,
}: UsePortfolioMotionArgs) {
  const els = useRef<Record<string, El | null>>({})
  const regCache = useRef<Map<string, (el: El | null) => void>>(new Map())
  const reg = (k: string) => {
    let fn = regCache.current.get(k)
    if (!fn) {
      fn = (el: El | null) => {
        els.current[k] = el
      }
      regCache.current.set(k, fn)
    }
    return fn
  }

  const boxIdleTimer = useRef(0)
  const lightboxRef = useRef(lightboxIndex)
  lightboxRef.current = lightboxIndex
  const projectCountRef = useRef(projectCount)
  projectCountRef.current = projectCount
  const openLightboxRef = useRef(openLightbox)
  openLightboxRef.current = openLightbox
  const sayRef = useRef(say)
  sayRef.current = say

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
    hidden: false,
    modalOpen,
    gridDirty: true,
    raf: 0,
    cache: new WeakMap() as WeakMap<object, Record<string, string>>,
    wallRef: wallItems,
  })
  s.current.wallRef = wallItems
  s.current.modalOpen = modalOpen

  const put = (el: El | null | undefined, prop: string, val: string) => {
    if (!el) return
    const c = s.current.cache
    let m = c.get(el)
    if (!m) c.set(el, (m = {}))
    if (m[prop] === val) return
    m[prop] = val
    if (prop === "d" || prop === "transform@" || prop === "stroke-width") {
      el.setAttribute(prop === "transform@" ? "transform" : prop, val)
    } else if (prop.charCodeAt(0) === 45) {
      el.style.setProperty(prop, val)
    } else {
      ;(el.style as unknown as Record<string, string>)[prop] = val
    }
  }

  const flag = (el: El | null | undefined, name: string, on: boolean) => {
    if (!el) return
    if (on !== el.hasAttribute(name)) on ? el.setAttribute(name, "") : el.removeAttribute(name)
  }

  const clearCursorLabel = () => {
    s.current.label = ""
    flag(cursorRef.current, "data-label", false)
  }

  const schedule = () => {
    const st = s.current
    if (!st.raf && !st.hidden && !st.modalOpen && st.visible && typeof window !== "undefined") {
      st.raf = window.requestAnimationFrame(frame)
    }
  }

  const frame = (now: number) => {
    const st = s.current
    st.raf = 0
    if (st.hidden || st.modalOpen || !st.visible) return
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

    if (seen("archive")) {
      const p = st.still ? 0.5 : progressFrom(at("archive"), st.len.archive, H)
      if (Math.abs(p - st.lastP) > 0.004 && st.mode === "preview" && p > GRID_AT) {
        st.mode = "grid"
        st.gridDirty = true
        setMode("grid")
      } else if (p <= GRID_AT * 0.5 && st.mode === "grid" && !st.still) {
        st.mode = "preview"
        setMode("preview")
      }
      st.lastP = p
      const wall = st.wallRef
      if (st.mode === "grid" || p > 0.02 || st.gridDirty) {
        st.gridDirty = false
        const pitch = pitchFor(W)
        const ph = pitch * ROW
        st.gx = st.still ? st.dragX : approach(st.gx, st.dragX, dt, 90)
        st.gy = st.still ? st.dragY - gridPanAt(p) * ph : approach(st.gy, st.dragY - gridPanAt(p) * ph, dt, 90)
        if (Math.abs(st.gx - st.dragX) > 0.3) busy = true
        const ox = wrap(st.gx, pitch)
        const oy = wrap(st.gy, ph)
        const c0 = Math.floor(-st.gx / pitch)
        const r0 = Math.floor(-st.gy / ph)
        const wallLen = Math.max(1, wall.length)
        const maxX = W + pitch * 1.5
        const maxY = H + ph * 1.5
        const minX = -pitch * 2
        const minY = -ph * 2
        for (let r = 0; r < POOL_R; r++) {
          const lr = r0 + r - 1
          const y = oy + (r - 1) * ph
          if (y < minY || y > maxY) continue
          const shift = lr & 1 ? pitch * 0.5 : 0
          for (let c = 0; c < POOL_C; c++) {
            const x = ox + (c - 1) * pitch + shift - pitch * 0.5
            if (x < minX || x > maxX) continue
            const k = r * POOL_C + c
            const cell = st.cells[k]
            if (!cell) continue
            put(cell, "transform", "translate3d(" + f(x) + "px," + f(y) + "px,0)")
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
    if (busy && st.visible && !st.hidden && !st.modalOpen) schedule()
  }

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const fp = window.matchMedia("(hover: hover) and (pointer: fine)")
    const sync = () => {
      s.current.still = rm.matches
      s.current.fine = fp.matches
      const nav = window.navigator as Navigator & {
        deviceMemory?: number
        connection?: { saveData?: boolean }
      }
      s.current.lowPower =
        (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
        (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2) ||
        Boolean(nav.connection?.saveData)
      const display = window.screen as Screen & { frameRate?: number }
      const refresh = display.frameRate && display.frameRate > 0 ? display.frameRate : 0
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
      const scale = st.wordW / (96 * 6 + 3 * 5)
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
      st.gridDirty = true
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
    const onVis = () => {
      const st = s.current
      st.hidden = document.hidden
      if (st.hidden) {
        if (st.raf) {
          window.cancelAnimationFrame(st.raf)
          st.raf = 0
        }
      } else {
        st.last = 0
        schedule()
      }
    }
    document.addEventListener("visibilitychange", onVis)
    const io = new IntersectionObserver((list) => {
      s.current.visible = list.some((x) => x.isIntersecting)
      if (s.current.visible) {
        s.current.last = 0
        schedule()
      }
    })
    io.observe(root)
    return () => {
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("scroll", onScroll)
      document.removeEventListener("visibilitychange", onVis)
      window.clearTimeout(boxIdleTimer.current)
      const st = s.current
      if (st.raf) window.cancelAnimationFrame(st.raf)
      st.raf = 0
    }
  }, [])

  useEffect(() => {
    const st = s.current
    st.mode = mode
    if (mode === "grid") st.gridDirty = true
  }, [mode])

  useEffect(() => {
    const st = s.current
    st.modalOpen = modalOpen
    if (modalOpen) {
      clearCursorLabel()
      if (st.raf) {
        window.cancelAnimationFrame(st.raf)
        st.raf = 0
      }
    } else {
      st.last = 0
      schedule()
    }
  }, [modalOpen])

  const actions = useMemo(() => {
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
      if (st.modalOpen) return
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
      const label = lightboxRef.current < 0 && hit ? hit.getAttribute("data-cursor") || "" : ""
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
        if (inner && st.magnet.classList.contains("bkm-cta")) {
          inner.style.transform = "translate(" + (dx * 0.12).toFixed(1) + "px," + (dy * 0.16).toFixed(1) + "px)"
        }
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
      const wallLen = Math.max(1, s.current.wallRef.length)
      const k = Number(ev.currentTarget.getAttribute("data-k") || 0) % wallLen
      setFocus(k)
      openLightboxRef.current(k)
    }

    const poke = () => {
      const st = s.current
      if (st.fall > 0) return
      st.pokes += 1
      if (letsGo(st.pokes) && !st.still) {
        st.fall = 1
        st.fvy = -0.55
        sayRef.current("Gerald let go. He's fine, he bounces.")
      } else {
        st.gw += (st.pokes % 2 ? 1 : -1) * (2.2 + Math.random())
        if (st.pokes === 3) sayRef.current("Careful. He's not very strong.")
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
      st.gridDirty = true
      st.lastP = 1
      setMode("grid")
      const travel = Math.max(0, (st.len.archive || window.innerHeight * TRACK.archive) - st.H)
      const y = window.scrollY + root.getBoundingClientRect().top + (st.off.archive || 0) + travel * 0.2
      window.scrollTo({ top: y, behavior: st.still ? "auto" : "smooth" })
      schedule()
    }

    const stepFocus = (delta: number) => {
      const len = Math.max(1, projectCountRef.current * 3)
      setFocus((i) => (i + delta + len) % len)
    }

    return {
      reg,
      clearCursorLabel,
      onMove,
      onLeave,
      onDown,
      onUp,
      boxDown,
      boxMove,
      boxUp,
      boxKey,
      gridDown,
      openCell,
      poke,
      pokeKey,
      boing,
      jump,
      browseArchive,
      stepFocus,
    }
  }, [])

  return actions
}
