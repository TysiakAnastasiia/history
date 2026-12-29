import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { MathText } from '../components/MathText'
import { RankBar } from '../components/RankBar'
import { Aside, LinkButton, Screen, SectionTitle, Title } from '../components/ui'
import { factOfDay, hasTopic, readyTopics, subjectOf, topicOf } from '../content'
import { gamesCount, JOURNEY } from '../lib/games'
import { examPlan } from '../lib/plan'
import { useProfile } from '../lib/profile'
import { dayKey, dayStreak } from '../lib/progress'
import { subjectById, SUBJECTS } from '../lib/subjects'
import { daysWord, topicsWord } from '../lib/words'

export function Home() {
  const { profile, update } = useProfile()
  const subject = subjectById(profile.subject)
  const history = subject.id === 'hist-ua'
  const fact = factOfDay(subject.id)
  const blitz = history ? profile.blitz : (profile.gameRecords[`blitz-${subject.id}`] ?? 0)
  const mistakes = profile.mistakes.filter((id) => {
    const n = topicOf(id)
    return hasTopic(n) && subjectOf(n).id === subject.id
  }).length

  return (
    <Screen>
      <RankBar />
      <Today />

      <nav className="mt-2 flex flex-wrap gap-2" aria-label="Предмет">
        {SUBJECTS.map((s) => {
          const on = s.id === subject.id
          return (
            <button
              key={s.id}
              disabled={!s.ready}
              aria-pressed={on}
              onClick={() => update((p) => ({ ...p, subject: s.id }))}
              className={`focus-visible:outline-fg rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-45 ${
                on
                  ? 'border-accent bg-accent text-accent-ink'
                  : 'border-line bg-glass enabled:hover:border-accent'
              }`}
            >
              <span aria-hidden>{s.icon}</span> {s.short}
              {!s.ready && ' · скоро'}
            </button>
          )
        })}
      </nav>

      <div className="mt-4 mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-muted mb-4 text-xs font-semibold tracking-[0.2em] uppercase">
            НМТ · тренажер
          </p>
          <Title>
            {subject.title[0]}
            {subject.title[1] && (
              <>
                <br />
                <span className="text-accent-text italic">{subject.title[1]}</span>
              </>
            )}
          </Title>
        </div>
        <Mascot size={history ? 140 : 110} />
      </div>

      <LinkButton to={`/topics/${subject.id}`} variant="primary">
        Тренування по темах
        <Icon name="arrow" />
      </LinkButton>
      {history && (
        <LinkButton to="/exam">
          <Icon name="exam" /> Пробний НМТ
          <Aside>
            {profile.examBest > 0 ? `рекорд ${profile.examBest}/54` : '30 завдань · 60 хв'}
          </Aside>
        </LinkButton>
      )}
      <LinkButton to="/mix">
        <Icon name="shuffle" />
        {history ? 'Мікс з усіх тем' : 'Мікс із готових тем'}
        <Aside>{topicsWord(readyTopics(subject.id).length)}</Aside>
      </LinkButton>
      <LinkButton to="/blitz">
        <Icon name="bolt" /> Бліц 60 секунд
        <Aside>рекорд {blitz}</Aside>
      </LinkButton>
      {mistakes > 0 && (
        <LinkButton to="/mistakes">
          <Icon name="target" /> Робота над помилками
          <Aside>{mistakes}</Aside>
        </LinkButton>
      )}

      {fact && (
        <Link to="/facts" className="glass hover:border-fg/25 mt-3 block p-5 transition">
          <div className="text-muted mb-2 text-xs font-semibold tracking-[0.18em] uppercase">
            Факт дня
          </div>
          <p className="font-display text-xl leading-snug">
            <MathText>{fact.text}</MathText>
          </p>
          <div className="text-accent-text mt-2 text-sm font-semibold">Усі цікаві факти →</div>
        </Link>
      )}

      <SectionTitle>Ігри</SectionTitle>
      <LinkButton to="/games/journey">
        <Icon name="map" /> {JOURNEY[subject.id].name}
        <Aside>{history ? 'шлях і боси епох' : 'артефакти й боси'}</Aside>
      </LinkButton>
      <LinkButton to="/games">
        <Icon name="games" /> Усі ігри
        <Aside>{gamesCount(subject.id)}</Aside>
      </LinkButton>

      <p className="text-muted mt-4 text-sm">
        Клавіші 1–5 — відповідь, Enter — далі. Звук, тема, шрифт і акаунт — у{' '}
        <Link to="/profile" className="underline underline-offset-4">
          профілі
        </Link>
        .
      </p>
    </Screen>
  )
}

/** Рядок «сьогодні»: скільки до НМТ, серія днів, ціль на день */
function Today() {
  const { profile } = useProfile()
  const today = dayKey()
  const plan = examPlan(profile)
  const streak = dayStreak(profile.days, today)
  const done = profile.days[today] ?? 0
  const cell = 'flex flex-col px-2 py-3 text-center'
  return (
    <Link
      to="/profile"
      className="glass divide-line hover:border-fg/25 grid grid-cols-3 divide-x transition"
    >
      <span className={cell}>
        <b className="text-lg font-semibold">
          {plan ? (plan.days > 0 ? daysWord(plan.days) : plan.days === 0 ? 'сьогодні' : '—') : '?'}
        </b>
        <span className="text-muted text-xs">{plan ? 'до НМТ' : 'вибери дату НМТ'}</span>
      </span>
      <span className={cell}>
        <b className="text-lg font-semibold">{streak > 0 ? `🔥 ${daysWord(streak)}` : '0 днів'}</b>
        <span className="text-muted text-xs">поспіль</span>
      </span>
      <span className={cell}>
        <b className="text-lg font-semibold">
          {done}/{profile.dailyGoal}
          {done >= profile.dailyGoal && ' ✓'}
        </b>
        <span className="text-muted text-xs">відповідей сьогодні</span>
      </span>
    </Link>
  )
}
