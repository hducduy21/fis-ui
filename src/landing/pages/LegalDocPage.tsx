import type { AppLang } from '../../data/i18n'
import type { Lang } from '../../data/copy'
import { PublicPageLayout } from './PublicPageLayout'
import { GROUP_LABEL } from './publicRoutes'
import type { LegalDocs } from './legalTypes'

export function LegalDocPage({
  lang,
  setLang,
  docs,
}: {
  lang: Lang
  setLang: (l: AppLang) => void
  docs: LegalDocs
}) {
  const doc = docs[lang]
  const g = GROUP_LABEL[lang]
  return (
    <PublicPageLayout lang={lang} setLang={setLang} title={doc.title}>
      <p className="muted" style={{ margin: '0 0 8px', fontSize: 14 }}>
        {g.lastUpdated}: <time dateTime={doc.lastUpdated}>{doc.lastUpdated}</time>
      </p>
      <p className="pg-lead">{doc.intro}</p>
      <nav aria-label={g.toc} className="glass doc-toc">
        <h2 className="pg-h3" style={{ marginTop: 0 }}>
          {g.toc}
        </h2>
        <ol>
          {doc.sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.heading}</a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="doc-body">
        {doc.sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`} className="pg-h2 doc-h">
              {i + 1}. {s.heading}
            </h2>
            {s.paragraphs?.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {s.items && (
              <ul>
                {s.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </PublicPageLayout>
  )
}
