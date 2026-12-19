import { useState } from 'react'
import { initialOf } from './teamData'
import type { TeamMember } from './teamData'

/** Square avatar: initials until /team/{slug}.png loads, so there is no broken image or layout shift. */
export function TeamAvatar({ member }: { member: TeamMember }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  return (
    <div className="tm-avatar">
      {!loaded && (
        <span className="tm-initial" aria-hidden="true">
          {initialOf(member.name)}
        </span>
      )}
      {!failed && (
        <img
          src={`/team/${member.slug}.png`}
          alt={`${member.name}, ${member.role}`}
          loading="lazy"
          width={240}
          height={240}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          style={{ opacity: loaded ? 1 : 0 }}
        />
      )}
    </div>
  )
}
