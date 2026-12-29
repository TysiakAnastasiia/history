import { Link } from 'react-router-dom'
import { useProfile } from '../lib/profile'
import { rankOf } from '../lib/xp'
import { ProgressBar } from './ui'

/** Смужка звання вгорі головної; веде в профіль */
export function RankBar() {
  const { profile } = useProfile()
  const r = rankOf(profile.xp)
  return (
    <Link
      to="/profile"
      aria-label="Мій профіль"
      className="glass hover:border-fg/25 focus-visible:outline-fg flex items-center gap-3 rounded-full px-4 py-2.5 transition focus-visible:outline-2 focus-visible:outline-offset-2"
      title={
        r.next ? `До звання «${r.next.name}»: ${r.next.from - profile.xp} XP` : 'Найвище звання'
      }
    >
      <span className="text-2xl" aria-hidden>
        {profile.avatar}
      </span>
      <span className="min-w-0">
        {profile.name && (
          <span className="block max-w-36 truncate text-sm leading-tight font-semibold">
            {profile.name}
          </span>
        )}
        <span className="font-display block text-xl leading-tight font-medium">{r.name}</span>
      </span>
      <ProgressBar value={r.progress} />
      <span className="text-muted shrink-0 text-sm">{profile.xp} XP</span>
      <span className="text-muted" aria-hidden>
        →
      </span>
    </Link>
  )
}
