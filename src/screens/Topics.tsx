import { useParams } from 'react-router-dom'
import { Aside, BackBar, Button, LinkButton, Screen, Title } from '../components/ui'
import { INDEX, localNumber, topicsOf } from '../content'
import { useProfile } from '../lib/profile'
import { toggleKnown, topicProgress } from '../lib/progress'
import { subjectById } from '../lib/subjects'

export function Topics() {
  const { profile, update } = useProfile()
  const subject = subjectById(useParams().subject ?? profile.subject)
  const topics = topicsOf(subject.id)
  return (
    <Screen>
      <BackBar>{subject.name}</BackBar>
      <Title>Теми</Title>
      <p className="text-muted mb-3">
        Тем у плані: {topics.length}. Якщо тему «скоро» ти вже знаєш, натисни на неї — план до НМТ
        це врахує.
      </p>
      {topics.map((t) => {
        const info = INDEX[t.n]
        const p = topicProgress(profile, t.n, info)
        const label = (
          <>
            <span className="text-muted w-7 shrink-0 tabular-nums">{localNumber(t.n)}</span>
            <span className="min-w-0">{t.title}</span>
          </>
        )
        return info ? (
          <LinkButton key={t.n} to={`/topic/${t.n}`}>
            {label}
            <Aside>
              {p.learned
                ? '✓'
                : p.value > 0
                  ? `${Math.max(1, Math.floor(p.value * 100))}%`
                  : `${info.questions} пит.`}
            </Aside>
          </LinkButton>
        ) : (
          <Button
            key={t.n}
            aria-pressed={p.learned}
            className={p.learned ? '' : 'opacity-50'}
            onClick={() => update((x) => toggleKnown(x, t.n))}
          >
            {label}
            <Aside>{p.learned ? 'знаю ✓' : 'скоро'}</Aside>
          </Button>
        )
      })}
    </Screen>
  )
}
