import type { AppLang } from '../../data/i18n'
import type { Lang } from '../../data/copy'
import { PublicPageLayout } from './PublicPageLayout'
import { PAGE_LABEL } from './publicRoutes'
import { TIMELINE, sortedTimeline } from './aboutData'
import type { TimelineEntry } from './aboutData'

export function AboutPage({
  lang,
  setLang,
  entries = TIMELINE,
}: {
  lang: Lang
  setLang: (l: AppLang) => void
  entries?: TimelineEntry[]
}) {
  const title = PAGE_LABEL[lang].about
  return (
    <PublicPageLayout lang={lang} setLang={setLang} title={title}>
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
    </PublicPageLayout>
  )
}
