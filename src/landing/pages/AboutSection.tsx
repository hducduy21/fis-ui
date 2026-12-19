import type { Lang } from '../../data/copy'
import { PAGE_LABEL } from './publicRoutes'
import { TIMELINE, sortedTimeline } from './aboutData'
import type { TimelineEntry } from './aboutData'

export function AboutSection({
  lang,
  entries = TIMELINE,
}: {
  lang: Lang
  entries?: TimelineEntry[]
}) {
  const title = PAGE_LABEL[lang].about
  return (
    <section id="about" aria-labelledby="about-h" className="pg-anchor">
      <h2 id="about-h" className="pg-h2">
        {title}
      </h2>
      <ol className="tl" aria-label={title}>
        {sortedTimeline(entries).map((e) => (
          <li key={`${e.year}-${e.title.en}`} className="tl-item">
            <span className="tl-dot" aria-hidden="true" />
            <time className="tl-year" dateTime={e.year}>
              {e.year}
            </time>
            <div className="tl-title">{e.title[lang]}</div>
            {e.description && <p className="muted tl-desc">{e.description[lang]}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}
