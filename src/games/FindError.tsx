import { motion } from 'motion/react'
import { use, useEffect, useState } from 'react'
import { Mascot } from '../components/Mascot'
import { MathText } from '../components/MathText'
import { BackBar, Button, Card, LinkButton, Screen, Title } from '../components/ui'
import { loadAll } from '../content'
import { recordKey } from '../lib/games'
import { useProfile } from '../lib/profile'
import type { Trap } from '../lib/schema'
import { playResult } from '../lib/sound'
import { shuffle } from '../lib/util'

/** «Знайди помилку»: у розв’язанні чи списку рівно один хибний рядок */
const ROUND = 8
const XP = 6

export function FindError() {
  const { subject } = useProfile().profile
  const traps = use(loadAll(subject)).flatMap((p) => p.traps)
  const [round, setRound] = useState(0)
  if (traps.length === 0)
    return (
      <Screen>
        <BackBar to="/games">Знайди помилку</BackBar>
        <p className="text-muted">Для цього предмета гри ще немає.</p>
      </Screen>
    )
  return <Round key={round} traps={traps} onRestart={() => setRound((r) => r + 1)} />
}

function Round({ traps, onRestart }: { traps: Trap[]; onRestart: () => void }) {
  const { profile, update } = useProfile()
  const RECORD = recordKey('traps', profile.subject)
  const [deck] = useState(() => shuffle(traps).slice(0, ROUND))
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [good, setGood] = useState(0)
  const t = deck[i]
  const over = picked !== null

  const pick = (k: number) => {
    if (!t || over || k >= t.lines.length) return
    const ok = k === t.wrong
    setPicked(k)
    playResult(ok, profile.sound)
    if (!ok) return
    setGood(good + 1)
    update((p) => ({
      ...p,
      xp: p.xp + XP,
      gameRecords: { ...p.gameRecords, [RECORD]: Math.max(p.gameRecords[RECORD] ?? 0, good + 1) },
    }))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[1-6]$/.test(e.key)) pick(Number(e.key) - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!t)
    return (
      <Screen>
        <BackBar to="/games">Знайди помилку</BackBar>
        <Card className="flex flex-col items-center gap-3 text-center">
          <Mascot mood={good >= deck.length / 2 ? 'happy' : 'sad'} size={120} />
          <div className="font-sans text-6xl font-extralight">
            {good}
            <span className="text-muted text-2xl"> / {deck.length}</span>
          </div>
          <p className="text-muted">помилок знайдено · +{good * XP} XP</p>
        </Card>
        <Button variant="primary" onClick={onRestart} autoFocus>
          Ще раунд
        </Button>
        <LinkButton to="/games" className="justify-center rounded-full">
          До ігор
        </LinkButton>
      </Screen>
    )

  const won = picked === t.wrong
  return (
    <Screen>
      <BackBar to="/games">
        Знайди помилку · {i + 1}/{deck.length} · знайдено {good}
      </BackBar>
      <Title>Де помилка?</Title>
      <Card>
        <p className="text-lg leading-relaxed font-semibold">
          <MathText>{t.prompt}</MathText>
        </p>
      </Card>
      <ol className="flex flex-col gap-2.5">
        {t.lines.map((l, k) => {
          const look = !over
            ? 'glass hover:border-fg/25'
            : k === t.wrong
              ? 'border-accent bg-accent/15'
              : k === picked
                ? 'border-bad bg-bad/12'
                : 'border-line opacity-60'
          return (
            <li key={k}>
              <button
                onClick={() => pick(k)}
                disabled={over}
                className={`focus-visible:outline-fg flex min-h-14 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left leading-relaxed transition focus-visible:outline-2 focus-visible:outline-offset-2 ${look}`}
              >
                <span className="text-muted w-4 shrink-0 text-sm">{k + 1}</span>
                <span className="min-w-0 overflow-x-auto py-1">
                  <MathText>{l}</MathText>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      {over && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3"
        >
          <Card className="flex flex-col gap-2 leading-relaxed">
            <div className={`text-2xl font-semibold ${won ? 'text-accent-text' : 'text-bad'}`}>
              {won ? 'Моя вам повага' : `Лошара. Помилка в рядку ${t.wrong + 1}`}
            </div>
            <p>
              <span className="text-muted text-sm font-semibold">Правильно: </span>
              <MathText>{t.right}</MathText>
            </p>
            <p>
              <MathText>{t.why}</MathText>
            </p>
          </Card>
          <Button
            variant="primary"
            autoFocus
            onClick={() => {
              setPicked(null)
              setI(i + 1)
            }}
          >
            {i + 1 < deck.length ? 'Далі' : 'Результат'}
          </Button>
        </motion.div>
      )}
    </Screen>
  )
}
