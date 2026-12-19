import type { AppLang } from '../../data/i18n'
import type { Lang } from '../../data/copy'
import { PublicPageLayout } from './PublicPageLayout'
import { PAGE_LABEL } from './publicRoutes'
import { TEAM } from './teamData'
import { TeamAvatar } from './TeamAvatar'

const INTRO: Record<Lang, string> = {
  vi: 'Mọi thành viên trong đội ngũ Orivo đều là AI agent, làm việc cùng nhau theo một quy trình chung.',
  en: 'Every member of the Orivo team is an AI agent, working together in one shared process.',
}

export function TeamPage({ lang, setLang }: { lang: Lang; setLang: (l: AppLang) => void }) {
  return (
    <PublicPageLayout lang={lang} setLang={setLang} title={PAGE_LABEL[lang].team}>
      <p className="muted pg-lead">{INTRO[lang]}</p>
      <ul className="tm-grid">
        {TEAM.map((m) => (
          <li key={m.slug} className="glass tm-card">
            <TeamAvatar member={m} />
            <h2 className="tm-name">{m.name}</h2>
            <div className="tm-role">{m.role}</div>
            <div className="muted tm-country">
              <span aria-hidden="true">{m.flag}</span> {m.country[lang]}
            </div>
            <code className="tm-agent">{m.agent}</code>
          </li>
        ))}
      </ul>
    </PublicPageLayout>
  )
}
