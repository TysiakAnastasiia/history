import { use, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { BackBar, Button, LinkButton, Screen } from '../components/ui'
import { loadAll } from '../content'
import { useProfile } from '../lib/profile'
import type { Question, SingleQuestion } from '../lib/schema'
import { shuffle } from '../lib/util'

const pool = (all: Question[]) => {
  const single = all.filter((q): q is SingleQuestion => q.type === 'single')
  // У задачах за хвилину встигають лише короткі питання на формули
  const quick = single.filter((q) => q.quick)
  return shuffle(quick.length ? quick : single)
}

export function Blitz() {
  const { profile } = useProfile()
  const history = profile.subject === 'hist-ua'
  const game = history ? 'blitz' : `blitz-${profile.subject}`
  const record = history ? profile.blitz : (profile.gameRecords[game] ?? 0)
  const all = use(loadAll(profile.subject)).flatMap((p) => p.questions)
  const [round, setRound] = useState(() => ({ n: 0, questions: pool(all) }))

  return (
    <Screen>
      <BackBar to="/games">Бліц · рекорд {record}</BackBar>
      <Quiz
        key={round.n}
        questions={round.questions}
        mode="blitz"
        game={game}
        finish={() => (
          <div className="flex flex-col gap-2.5">
            <Button
              variant="primary"
              onClick={() => setRound((r) => ({ n: r.n + 1, questions: pool(all) }))}
            >
              Ще раз
            </Button>
            <LinkButton to="/games">До ігор</LinkButton>
          </div>
        )}
      />
    </Screen>
  )
}
