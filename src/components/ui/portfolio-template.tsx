import { Suspense, lazy, memo, useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react"
import { FONTS } from "./bunkum-assets"
import { CARTON_ART } from "./bunkum-art"
import Navbar from "./Navbar"
import HeroStage from "./HeroStage"
import AboutSection from "./AboutSection"
import IndexSection from "./IndexSection"
import ArchiveSection from "./ArchiveSection"
import FooterSection from "./FooterSection"

const LightboxModal = lazy(() => import("./LightboxModal"))
const BeyondCodeModal = lazy(() => import("./BeyondCodeModal"))
const ResumeModal = lazy(() => import("./ResumeModal"))
const ContactModal = lazy(() => import("./ContactModal"))
import "../../styles/portfolio-template.css"
import { THEMES, nextTheme } from "../../lib/bunkum-engine"
import { buildCertRows, buildLightboxItems, buildProjectRows, buildWallItems } from "../../lib/archive-items"
import { buildAboutParagraphs, buildRootVars, buildSafeMailto, buildStackItems } from "../../lib/portfolio-helpers"
import { sanitizeEmail } from "../../lib/security"
import { usePortfolioMotion } from "../../hooks/usePortfolioMotion"
import type { PortfolioTemplateProps } from "../../types/portfolio"

export * from "../../types/portfolio"
export {
  CELLS,
  FAR,
  GAP,
  GRID_AT,
  LET_GO,
  LOOK,
  NEAR,
  PAD,
  ROW,
  SPIN,
  STRETCH,
  T,
  TAU_LETTER,
  TAU_LOOK,
  THEMES,
  TRACK,
  VB_W,
  WORD,
  approach,
  baseFor,
  cellKind,
  cellMid,
  cellX,
  clamp01,
  glyph,
  gridPanAt,
  lerp,
  letsGo,
  lookAt,
  nextTheme,
  pendulum,
  pitchFor,
  progressFrom,
  pullAt,
  smooth,
  span,
  stageTopAt,
  stretchTargets,
  vbH,
  wrap,
} from "../../lib/bunkum-engine"

const FontsStyle = memo(() => <style>{FONTS}</style>)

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
  cvUrl = null,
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
  const rootRef = useRef<HTMLDivElement | null>(null)
  const probeRef = useRef<HTMLDivElement | null>(null)
  const cursorRef = useRef<HTMLDivElement | null>(null)
  const labelRef = useRef<HTMLSpanElement | null>(null)
  const toastTimer = useRef(0)

  const clipId = "bkm-clip" + useId().replace(/[^a-zA-Z0-9]/g, "")
  const [base, setBase] = useState(240)
  const [lb, setLb] = useState(-1)
  const [theme, setTheme] = useState(0)
  const [mode, setMode] = useState("preview")
  const [focus, setFocus] = useState(0)
  const [toast, setToast] = useState({ text: "", on: false })
  const [contactOpen, setContactOpen] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [beyondCodeOpen, setBeyondCodeOpen] = useState(false)

  const wallItems = useMemo(() => buildWallItems(projects, links), [projects, links])
  const projectRows = useMemo(() => buildProjectRows(projects, wallItems.length, year), [projects, wallItems.length, year])
  const certRows = useMemo(() => buildCertRows(certifications, wallItems.length), [certifications, wallItems.length])
  const lightboxItems = useMemo(() => buildLightboxItems(wallItems, certifications), [wallItems, certifications])

  const say = useCallback((text: string) => {
    setToast({ text, on: true })
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast((t) => ({ ...t, on: false })), 2800)
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const anyModalOpen = resumeOpen || beyondCodeOpen || contactOpen || lb >= 0

  const openLightbox = useCallback((index: number) => setLb(index), [])

  const motion = usePortfolioMotion({
    rootRef,
    probeRef,
    cursorRef,
    labelRef,
    wallItems,
    projectCount: projects.length,
    mode,
    lightboxIndex: lb,
    modalOpen: anyModalOpen,
    setBase,
    setMode,
    setFocus,
    openLightbox,
    say,
  })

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

  const copyEmail = useCallback(() => {
    const safeEmail = sanitizeEmail(email) || email
    const done = () => say("Copied. Looking forward to connecting!")
    if (navigator.clipboard) navigator.clipboard.writeText(safeEmail).then(done, () => say(safeEmail))
    else say(safeEmail)
  }, [email, say])

  const submitContact = useCallback(
    (ev: FormEvent<HTMLFormElement>) => {
      ev.preventDefault()
      const mailto = buildSafeMailto(email, new FormData(ev.currentTarget))
      if (mailto) window.location.href = mailto
      setContactOpen(false)
    },
    [email],
  )

  const rotate = useCallback(() => {
    setTheme((cur) => {
      const n = nextTheme(cur)
      say(THEMES[n].name + ".")
      return n
    })
  }, [say])

  const openResume = useCallback(() => {
    motion.clearCursorLabel()
    setResumeOpen(true)
  }, [motion])

  const closeResume = useCallback(() => setResumeOpen(false), [])
  const openBeyondFromResume = useCallback(() => {
    setResumeOpen(false)
    setBeyondCodeOpen(true)
  }, [])
  const closeBeyondCode = useCallback(() => setBeyondCodeOpen(false), [])
  const showFeaturedArchive = useCallback(() => motion.jump("archive"), [motion])
  const openContact = useCallback(() => setContactOpen(true), [])
  const closeContact = useCallback(() => setContactOpen(false), [])
  const jumpTop = useCallback(() => motion.jump("hero"), [motion])

  const th = THEMES[theme]
  const vars = useMemo(() => buildRootVars(theme, wallItems, CARTON_ART), [theme, wallItems])
  const rootStyle = { ...vars, ...style } as CSSProperties
  const aboutParagraphs = useMemo(() => buildAboutParagraphs(bio, skillsIntro, facts), [bio, skillsIntro, facts])
  const stackItems = useMemo(() => buildStackItems(tools, skills), [tools, skills])
  const activeLb = lb >= 0 ? lightboxItems[lb] : null

  return (
    <div
      ref={rootRef}
      className={"bkm-root portfolio-root" + (className ? " " + className : "")}
      style={rootStyle}
      onPointerMove={motion.onMove}
      onPointerLeave={motion.onLeave}
      onPointerDown={motion.onDown}
      onPointerUp={motion.onUp}
      onPointerCancel={motion.onUp}
    >
      <FontsStyle />
      <div
        ref={probeRef}
        aria-hidden="true"
        style={{ position: "absolute", left: 0, top: 0, width: 1, height, visibility: "hidden", pointerEvents: "none" }}
      />

      <Navbar
        title={title}
        year={year}
        themeName={th.name}
        resumeOpen={resumeOpen}
        onJump={motion.jump}
        onOpenResume={openResume}
        onRotateTheme={rotate}
      />

      <HeroStage
        name={name}
        role={role}
        location={location}
        height={height}
        base={base}
        clipId={clipId}
        reg={motion.reg}
        onBoing={motion.boing}
        onPoke={motion.poke}
        onPokeKey={motion.pokeKey}
        onBoxDown={motion.boxDown}
        onBoxMove={motion.boxMove}
        onBoxUp={motion.boxUp}
        onBoxKey={motion.boxKey}
      />

      <AboutSection
        height={height}
        aboutParagraphs={aboutParagraphs}
        experience={experience}
        stackItems={stackItems}
        education={education}
        email={email}
        links={links}
        location={location}
        reg={motion.reg}
      />

      <Suspense fallback={null}>
        {resumeOpen && (
          <ResumeModal
            cvUrl={cvUrl}
            onClose={closeResume}
            onOpenBeyondCode={openBeyondFromResume}
            onNotify={say}
          />
        )}

        {beyondCodeOpen && <BeyondCodeModal onClose={closeBeyondCode} />}
      </Suspense>

      <IndexSection projectRows={projectRows} certRows={certRows} reg={motion.reg} onOpenLightbox={openLightbox} />

      <ArchiveSection
        height={height}
        mode={mode}
        focus={focus}
        wallItems={wallItems}
        projectCount={projects.length}
        reg={motion.reg}
        onGridDown={motion.gridDown}
        onOpenCell={motion.openCell}
        onSetFocus={setFocus}
        onStepFocus={motion.stepFocus}
        onOpenLightbox={openLightbox}
        onBrowseArchive={motion.browseArchive}
        onShowFeatured={showFeaturedArchive}
      />

      <FooterSection
        name={name}
        year={year}
        location={location}
        email={email}
        cvUrl={cvUrl}
        letter={letter}
        wallItems={wallItems}
        reg={motion.reg}
        onOpenLightbox={openLightbox}
        onOpenContact={openContact}
        onCopyEmail={copyEmail}
        onJumpTop={jumpTop}
      />

      <Suspense fallback={null}>
        {activeLb && (
          <LightboxModal
            item={activeLb}
            index={lb}
            total={lightboxItems.length}
            onClose={() => setLb(-1)}
            onPrev={() => setLb((i) => (i + lightboxItems.length - 1) % lightboxItems.length)}
            onNext={() => setLb((i) => (i + 1) % lightboxItems.length)}
          />
        )}

        {contactOpen && (
          <ContactModal
            email={email}
            links={links}
            onClose={closeContact}
            onCopy={copyEmail}
            onSubmit={submitContact}
          />
        )}
      </Suspense>

      <div className="bkm-toast" data-on={toast.on ? "" : undefined} role="status" aria-live="polite">
        {toast.text}
      </div>
      <div ref={cursorRef} className="bkm-cursor" aria-hidden="true">
        <span ref={labelRef} className="bkm-clab bkm-mono" />
      </div>
    </div>
  )
}
