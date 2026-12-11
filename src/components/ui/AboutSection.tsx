import { memo } from "react"
import { STICKERS } from "./bunkum-assets"
import { SAFE_EXTERNAL_REL, sanitizeEmail, sanitizeHref } from "../../lib/security"
import type { El, PortfolioEducation, PortfolioExperience, PortfolioLink } from "../../types/portfolio"

type StackItem = {
  name: string
  note?: string
}

type AboutSectionProps = {
  height: string
  aboutParagraphs: string[]
  experience: PortfolioExperience[]
  stackItems: StackItem[]
  education: PortfolioEducation[]
  email: string
  links: PortfolioLink[]
  location: string
  reg: (key: string) => (el: El | null) => void
}

function AboutSection({
  height,
  aboutParagraphs,
  experience,
  stackItems,
  education,
  email,
  links,
  location,
  reg,
}: AboutSectionProps) {
  return (
    <section
      ref={reg("studio")}
      className="bkm-panel bkm-stars"
      style={{ marginTop: "calc(" + height + " * -1)" }}
      aria-labelledby="bkm-studio"
    >
      <h2 id="bkm-studio" className="bkm-h2">
        About
      </h2>
      <img className="bkm-star" src={STICKERS.s3} alt="" width={140} height={140} loading="lazy" decoding="async" />
      <div className="bkm-cols">
        <div className="bkm-about">
          {aboutParagraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
          {experience.length > 0 && (
            <div className="bkm-experience">
              <h3 className="bkm-mono">( Work Experience )</h3>
              {experience.map((item) => (
                <article key={item.title + (item.period || "")} className="bkm-experience-item">
                  <div className="bkm-experience-head">
                    <strong>{item.title}</strong>
                    {item.period ? <span>{item.period}</span> : null}
                  </div>
                  {item.company ? <small>{item.company}</small> : null}
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          )}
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
                <small>{[ed.place ? ed.title : "Primary & Middle School", ed.period].filter(Boolean).join(" · ")}</small>
              </li>
            ))}
          </ul>
        </div>

        <div className="bkm-col">
          <h3 className="bkm-mono">( Say hi )</h3>
          <ul>
            {sanitizeEmail(email) && (
              <li>
                <a href={"mailto:" + sanitizeEmail(email)} data-cursor="Write me">
                  {sanitizeEmail(email)}
                </a>
              </li>
            )}
            {links.map((lk) => {
              const safeHref = sanitizeHref(lk.href)
              if (!safeHref) return null
              return (
                <li key={lk.label}>
                  <a href={safeHref} target="_blank" rel={SAFE_EXTERNAL_REL} data-cursor={lk.label}>
                    {lk.label} ↗
                  </a>
                </li>
              )
            })}
            <li>
              <small>{location}</small>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export default memo(AboutSection)
