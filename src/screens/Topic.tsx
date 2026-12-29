import { use } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Aside, BackBar, Button, LinkButton, ProgressBar, Screen, Title } from '../components/ui'
import {
  hasTopic,
  INDEX,
  loadPack,
  localNumber,
  sectionKey,
  subjectOf,
  topicTitle,
} from '../content'
import { useProfile } from '../lib/profile'
import { toggleKnown, topicProgress } from '../lib/progress'

export function Topic() {
  const n = Number(useParams().n)
  const { profile, update } = useProfile()
  if (!hasTopic(n)) return <Navigate to="/topics" replace />
  const pack = use(loadPack(n))

  const isRead = (id: string) => profile.read.includes(sectionKey(n, id))
  const read = pack.theory.filter((s) => isRead(s.id)).length
  const progress = topicProgress(profile, n, INDEX[n])
  const known = profile.known.includes(n)
  const mistakes = pack.questions.filter((q) => profile.mistakes.includes(q.id)).length

  return (
    <Screen>
      <BackBar to={`/topics/${subjectOf(n).id}`}>
        {subjectOf(n).name} · тема {localNumber(n)}
      </BackBar>
      <Title>{topicTitle(n)}</Title>

      <div className="mt-2 flex items-center gap-3">
        <ProgressBar value={progress.value} />
        <span className="text-muted text-sm">
          {progress.learned
            ? 'тему вивчено ✓'
            : `${Math.floor(progress.value * 100)}% · розв’язано ${progress.solved} з ${progress.goal} потрібних`}
        </span>
      </div>

      <LinkButton to={`/topic/${n}/quiz`} variant="primary" className="mt-4">
        Тренування · {Math.min(20, pack.questions.length)} з {pack.questions.length} питань
      </LinkButton>
      {mistakes > 0 && (
        <LinkButton to={`/topic/${n}/quiz?mistakes=1`}>
          Робота над помилками
          <Aside>{mistakes}</Aside>
        </LinkButton>
      )}

      {pack.theory.length > 0 && (
        <>
          <div className="mt-4 flex items-center gap-3">
            <h2 className="text-lg font-semibold">Теорія</h2>
            <ProgressBar value={read / pack.theory.length} />
            <span className="text-muted text-sm">
              {read}/{pack.theory.length}
            </span>
          </div>
          {pack.theory.map((s, k) => (
            <LinkButton key={s.id} to={`/topic/${n}/theory/${s.id}`}>
              <span className="text-muted w-5 shrink-0">{k + 1}</span>
              {s.title}
              <Aside>{isRead(s.id) ? '✓' : ''}</Aside>
            </LinkButton>
          ))}
        </>
      )}

      <Button
        className="mt-4"
        aria-pressed={known}
        onClick={() => update((p) => toggleKnown(p, n))}
      >
        <span className="min-w-0">
          {known ? 'Позначено: я знаю цю тему' : 'Я вже знаю цю тему'}
          <span className="text-muted block text-sm">
            {known ? 'Натисни, щоб зняти позначку' : 'Зарахувати її як вивчену в плані до НМТ'}
          </span>
        </span>
        <Aside>{known ? '✓' : ''}</Aside>
      </Button>
    </Screen>
  )
}
