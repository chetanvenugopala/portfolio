import { memo, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react"
import { STICKERS } from "./bunkum-assets"
import {
  CELLS,
  SIG_CHETAN,
  T,
  TRACK,
  VB_W,
  WORD,
  cellMid,
  cellX,
  f,
  glyph,
  vbH,
} from "../../lib/bunkum-engine"
import type { El } from "../../types/portfolio"

type HeroStageProps = {
  name: string
  role: string
  location: string
  height: string
  base: number
  clipId: string
  reg: (key: string) => (el: El | null) => void
  onBoing: (ev: { currentTarget: Element }) => void
  onPoke: () => void
  onPokeKey: (ev: ReactKeyboardEvent) => void
  onBoxDown: (ev: ReactPointerEvent<HTMLDivElement>) => void
  onBoxMove: (ev: ReactPointerEvent<HTMLDivElement>) => void
  onBoxUp: (ev: ReactPointerEvent<HTMLDivElement>) => void
  onBoxKey: (ev: ReactKeyboardEvent<HTMLDivElement>) => void
}

const BOX_KEYS = ["box0", "box1", "box2", "box3", "box4", "box5"] as const
const bg = (k: string) => ({ backgroundImage: "var(--bk-" + k + ")" }) as CSSProperties

function HeroStage({
  name,
  role,
  location,
  height,
  base,
  clipId,
  reg,
  onBoing,
  onPoke,
  onPokeKey,
  onBoxDown,
  onBoxMove,
  onBoxUp,
  onBoxKey,
}: HeroStageProps) {
  const vbh = vbH(base)
  const hCrossbarY = T / 2 + (base - T) * 0.48
  const stage = { height } as CSSProperties

  return (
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
              <g className="bkm-perch bkm-hit" data-cursor="Boop" onClick={onBoing}>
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
              <g className="bkm-hit" role="button" tabIndex={0} aria-label="Poke Gerald" data-cursor="Poke" onClick={onPoke} onKeyDown={onPokeKey}>
                <image href={STICKERS.s1} x={-32} y={-7} width={64} height={80} preserveAspectRatio="xMidYMid meet" />
              </g>
            </g>
          </svg>
        </div>

        <div
          ref={reg("box")}
          className="bkm-box"
          role="group"
          tabIndex={0}
          aria-label="Interactive project pack. Drag to rotate it; use arrow keys to rotate it."
          onPointerDown={onBoxDown}
          onPointerMove={onBoxMove}
          onPointerUp={onBoxUp}
          onPointerCancel={onBoxUp}
          onKeyDown={onBoxKey}
        >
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
  )
}

export default memo(HeroStage)
