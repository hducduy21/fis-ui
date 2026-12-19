import type { Lang } from '../../data/copy'
import { PAGE_LABEL } from './publicRoutes'
import { CAREERS_COPY, OPEN_POSITIONS } from './careersData'
import type { JobOpening } from './careersData'

export function CareersSection({
  lang,
  positions = OPEN_POSITIONS,
}: {
  lang: Lang
  positions?: JobOpening[]
}) {
  const c = CAREERS_COPY[lang]
  return (
    <section id="careers" aria-labelledby="careers-h" className="pg-anchor">
      <h2 id="careers-h" className="pg-h2">
        {PAGE_LABEL[lang].careers}
      </h2>
      <section aria-labelledby="careers-hero" className="pg-section">
        <h3 id="careers-hero" className="pg-h3">
          {c.heroTitle}
        </h3>
        <p className="muted pg-lead">{c.heroText}</p>
      </section>
      <section aria-labelledby="careers-why" className="pg-section">
        <h3 id="careers-why" className="pg-h3">
          {c.whyTitle}
        </h3>
        {c.groups.map((g) => (
          <div key={g.heading} style={{ marginBottom: 28 }}>
            <h4 className="pg-h3">{g.heading}</h4>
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
        <h3 id="careers-open" className="pg-h3">
          {c.openTitle}
        </h3>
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
    </section>
  )
}
