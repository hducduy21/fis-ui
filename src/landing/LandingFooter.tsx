import { Link } from 'react-router-dom'
import { OrivoLockup } from '../components/shared'
import type { Lang } from '../data/copy'
import { LANDING_COPY } from './landingCopy'
import {
  COMPANY_PAGES,
  GROUP_LABEL,
  LEGAL_PAGES,
  PAGE_LABEL,
  PUBLIC_PATH,
} from './pages/publicRoutes'
import type { PublicPageId } from './pages/publicRoutes'

const SERVICE_HASHES = ['#quy-trinh', '#cong-du-an', '#bang-gia', '#bao-hanh']
const LINK_STYLE = { color: '#d1d5db', minHeight: 24 } as const

function FooterGroup({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div style={{ flex: '0 1 180px' }}>
      <h2
        className="muted"
        style={{
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: '.06em',
          textTransform: 'uppercase',
          margin: '0 0 14px',
          fontFamily: 'inherit',
        }}
      >
        {heading}
      </h2>
      <ul
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          fontSize: 14,
          listStyle: 'none',
          margin: 0,
          padding: 0,
        }}
      >
        {children}
      </ul>
    </div>
  )
}

/** Landing footer (Services, Company, Legal). Contact is deliberately not offered. */
export function LandingFooter({ lang, onLanding = false }: { lang: Lang; onLanding?: boolean }) {
  const c = LANDING_COPY[lang]
  const labels = PAGE_LABEL[lang]
  const page = (id: PublicPageId) => (
    <li key={id}>
      <Link className="ft-link" to={PUBLIC_PATH[id]} style={LINK_STYLE}>
        {labels[id]}
      </Link>
    </li>
  )
  return (
    <footer
      style={{
        padding: '56px 24px 40px',
        borderTop: '1px solid rgba(255,255,255,.08)',
        background: '#05070f',
      }}
    >
      <div
        className="w"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 48, justifyContent: 'space-between' }}
      >
        <div style={{ flex: '1 1 280px' }}>
          <OrivoLockup dark height={30} />
          <p
            className="muted"
            style={{ margin: '14px 0 0', maxWidth: 280, fontSize: 13, lineHeight: 1.6 }}
          >
            {c.footer.tagline}
          </p>
        </div>
        {c.footer.cols.map((col) => (
          <FooterGroup key={col.h} heading={col.h}>
            {col.items.map((it, ii) => (
              <li key={it}>
                <a
                  className="ft-link"
                  href={`${onLanding ? '' : '/'}${SERVICE_HASHES[ii]}`}
                  style={LINK_STYLE}
                >
                  {it}
                </a>
              </li>
            ))}
          </FooterGroup>
        ))}
        <FooterGroup heading={GROUP_LABEL[lang].company}>{COMPANY_PAGES.map(page)}</FooterGroup>
        <FooterGroup heading={GROUP_LABEL[lang].legal}>{LEGAL_PAGES.map(page)}</FooterGroup>
      </div>
      <div className="w muted" style={{ marginTop: 40, fontSize: 12 }}>
        {c.footer.copy}
      </div>
    </footer>
  )
}
