import type { AppLang } from '../../data/i18n'
import type { Lang } from '../../data/copy'
import { PublicPageLayout } from './PublicPageLayout'
import { PAGE_LABEL } from './publicRoutes'
import { CAREERS_COPY, OPEN_POSITIONS } from './careersData'
import type { JobOpening } from './careersData'

export function CareersPage({
  lang,
  setLang,
  positions = OPEN_POSITIONS,
}: {
  lang: Lang
  setLang: (l: AppLang) => void
  positions?: JobOpening[]
}) {
  const c = CAREERS_COPY[lang]
  return (
    <PublicPageLayout lang={lang} setLang={setLang} title={PAGE_LABEL[lang].careers}>
      <section aria-labelledby="careers-hero" className="pg-section">
        <h2 id="careers-hero" className="pg-h2">
          {c.heroTitle}
        </h2>
        <p className="muted pg-lead">{c.heroText}</p>
      </section>
      <section aria-labelledby="careers-why" className="pg-section">
        <h2 id="careers-why" className="pg-h2">
          {c.whyTitle}
        </h2>
        {c.groups.map((g) => (
          <div key={g.heading} style={{ marginBottom: 28 }}>
            <h3 className="pg-h3">{g.heading}</h3>
            <ul className="pg-cards">
              {g.cards.map((card) => (
                <li key={card.title} className="glass">
                  <div className="pg-card-t">{card.title}</div>
                  <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                    {card.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <section aria-labelledby="careers-open" className="pg-section">
        <h2 id="careers-open" className="pg-h2">
          {c.openTitle}
        </h2>
        {positions.length === 0 ? (
          <div className="glass" data-testid="careers-empty">
            <div className="pg-card-t">{c.emptyTitle}</div>
            <p className="muted" style={{ margin: 0 }}>
              {c.emptyText}
            </p>
          </div>
        ) : (
          <ul className="pg-cards">
            {positions.map((p) => (
              <li key={p.id} className="glass">
                {p.title}
              </li>
            ))}
          </ul>
        )}
      </section>
    </PublicPageLayout>
  )
}
