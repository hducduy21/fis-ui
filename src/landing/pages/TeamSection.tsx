import type { Lang } from '../../data/copy'
import { PAGE_LABEL } from './publicRoutes'
import { TEAM } from './teamData'
import { TeamAvatar } from './TeamAvatar'

const INTRO: Record<Lang, string> = {
  vi: 'Các thành viên trong đội ngũ Orivo là AI agent, làm việc cùng nhau theo một quy trình chung. Mai (Sales Executive) là persona của đội, không có agent d3d.',
  en: 'The members of the Orivo team are AI agents, working together in one shared process. Mai (Sales Executive) is a team persona without a d3d agent.',
}

export function TeamSection({ lang }: { lang: Lang }) {
  return (
    <section id="team" aria-labelledby="team-h" className="pg-anchor">
      <h2 id="team-h" className="pg-h2">
        {PAGE_LABEL[lang].team}
      </h2>
      <p className="muted pg-lead">{INTRO[lang]}</p>
      <ul className="tm-grid">
        {TEAM.map((m) => (
          <li key={m.slug} className="glass tm-card">
            <TeamAvatar member={m} />
            <h3 className="tm-name">{m.name}</h3>
            <div className="tm-role">{m.role}</div>
            <div className="muted tm-country">
              <span aria-hidden="true">{m.flag}</span> {m.country[lang]}
            </div>
            {m.agent && <code className="tm-agent">{m.agent}</code>}
          </li>
        ))}
      </ul>
    </section>
  )
}
