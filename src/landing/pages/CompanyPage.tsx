import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import type { AppLang } from '../../data/i18n'
import type { Lang } from '../../data/copy'
import { PublicPageLayout } from './PublicPageLayout'
import { GROUP_LABEL } from './publicRoutes'
import { AboutSection } from './AboutSection'
import { TeamSection } from './TeamSection'
import { CareersSection } from './CareersSection'

/** One public company page: About (timeline), Team, Careers. Sections are anchored (#about, #team, #careers). */
export function CompanyPage({ lang, setLang }: { lang: Lang; setLang: (l: AppLang) => void }) {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth' })
  }, [hash])
  return (
    <PublicPageLayout lang={lang} setLang={setLang} title={GROUP_LABEL[lang].company}>
      <AboutSection lang={lang} />
      <TeamSection lang={lang} />
      <CareersSection lang={lang} />
    </PublicPageLayout>
  )
}
