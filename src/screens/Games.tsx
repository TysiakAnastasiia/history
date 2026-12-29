import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { BackBar, Screen, Title } from '../components/ui'
import { useProfile } from '../lib/profile'
import { gamesOf } from '../lib/games'
import type { SubjectId } from '../lib/subjects'

const ABOUT: Record<SubjectId, string> = {
  'hist-ua': 'Граючи, повторюєш дати, діячів і терміни.',
  math: 'Граючи, запам’ятовуєш формули й типові пастки.',
  ukr: 'Граючи, запам’ятовуєш правила й винятки.',
  phys: 'Граючи, запам’ятовуєш формули й закони.',
}

export function Games() {
  const { profile } = useProfile()
  return (
    <Screen wide>
      <BackBar />
      <Title>Ігри</Title>
      <p className="text-muted">
        {ABOUT[profile.subject]} З кожною новою темою в іграх автоматично більше матеріалу.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {gamesOf(profile.subject).map((g) => {
          const v = g.recordKey
            ? profile.gameRecords[g.recordKey]
            : g.to === '/blitz'
              ? profile.blitz
              : undefined
          const rec =
            v !== undefined && (v > 0 || g.recordKey?.startsWith('memory'))
              ? g.record
                ? g.record(v)
                : `рекорд: ${v}`
              : null
          return (
            <Link
              key={g.to}
              to={g.to}
              className="glass hover:border-fg/25 flex flex-col gap-2 p-5 transition"
            >
              <span className="text-accent-text">
                <Icon name={g.icon} size={26} />
              </span>
              <span className="font-display text-2xl leading-tight font-medium">{g.name}</span>
              <span className="text-muted text-sm leading-snug">{g.about}</span>
              {rec && <span className="text-muted mt-auto pt-1 text-xs">{rec}</span>}
            </Link>
          )
        })}
      </div>
    </Screen>
  )
}
