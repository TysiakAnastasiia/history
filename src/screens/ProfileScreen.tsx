import { useState, type ReactNode } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import {
  Aside,
  BackBar,
  Button,
  Card,
  LinkButton,
  ProgressBar,
  Screen,
  SectionTitle,
  Toggle,
} from '../components/ui'
import { useAuth } from '../lib/auth'
import { allProgress, examPlan, type SubjectProgress } from '../lib/plan'
import { useProfile } from '../lib/profile'
import {
  achievements,
  bestDayStreak,
  calendar,
  dayKey,
  dayStreak,
  type Plan,
} from '../lib/progress'
import type { Profile, Theme } from '../lib/storage'
import { daysWord, longDate, plural, tipOfDay, topicsWord } from '../lib/words'
import { rankOf } from '../lib/xp'

const AVATARS = [
  '🐱',
  '🦊',
  '🦉',
  '🐺',
  '🐸',
  '🦄',
  '🐼',
  '🦁',
  '🐧',
  '🐙',
  '🌻',
  '👑',
  '🚀',
  '🎧',
  '🧠',
  '⚔️',
]
const STATUSES = [
  '📚 Готуюся',
  '🔥 У потоці',
  '🎯 Ціль — 200',
  '☕ На каві й формулах',
  '🧨 Режим дедлайну',
  '😴 Відпочиваю',
]
const GOALS = [10, 20, 40, 60]
const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: 'як у системі' },
  { value: 'dark', label: 'темна' },
  { value: 'light', label: 'світла' },
]

type Set = <K extends keyof Profile>(k: K, v: Profile[K]) => void

const field =
  'glass placeholder:text-muted focus-visible:outline-fg min-h-12 w-full min-w-0 rounded-2xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2'

function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      aria-pressed={on}
      onClick={onClick}
      className={`focus-visible:outline-fg rounded-full border px-4 py-2 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 ${
        on ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-glass hover:border-accent'
      }`}
    >
      {children}
    </button>
  )
}

export function ProfileScreen() {
  const { profile, update } = useProfile()
  const set: Set = (k, v) => update((p) => ({ ...p, [k]: v }))
  const progress = allProgress(profile)
  const learned = progress.reduce((s, x) => s + x.learned, 0)
  const active = progress.filter((x) => x.solved > 0).length

  return (
    <Screen>
      <BackBar>Профіль</BackBar>
      <Identity profile={profile} set={set} />

      <SectionTitle>До НМТ</SectionTitle>
      <ExamPlan profile={profile} set={set} progress={progress} />

      <SectionTitle>Прогрес по предметах</SectionTitle>
      {progress.map((s) => (
        <SubjectCard key={s.subject.id} s={s} profile={profile} />
      ))}

      <SectionTitle>Активність</SectionTitle>
      <Activity profile={profile} set={set} />

      <SectionTitle>Досягнення</SectionTitle>
      <Achievements profile={profile} learned={learned} active={active} />

      <SectionTitle>Порада дня</SectionTitle>
      <Card>
        <p className="font-display text-xl leading-snug">{tipOfDay(dayKey())}</p>
      </Card>

      <SectionTitle>Налаштування</SectionTitle>
      <Settings profile={profile} set={set} />

      <SectionTitle>Акаунт</SectionTitle>
      <Account />
    </Screen>
  )
}

function Identity({ profile, set }: { profile: Profile; set: Set }) {
  const [editing, setEditing] = useState(!profile.name)
  const r = rankOf(profile)
  return (
    <Card>
      <div className="flex items-center gap-4">
        <span
          className="bg-accent/15 flex size-20 shrink-0 items-center justify-center rounded-full text-5xl"
          aria-hidden
        >
          {profile.avatar}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display truncate text-4xl leading-tight font-medium">
            {profile.name || 'Без імені'}
          </h1>
          {profile.status && <p className="truncate">{profile.status}</p>}
          <p className="text-muted text-sm">
            {r.icon} {r.name} · усього {profile.xp} XP
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <ProgressBar value={r.progress} />
        <span className="text-muted text-sm">
          {r.next ? `до «${r.next.name}» ${r.left} XP` : 'найвище звання'}
        </span>
      </div>

      {editing ? (
        <div className="mt-5 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Ім’я
            <input
              className={`${field} text-base font-normal`}
              value={profile.name}
              maxLength={30}
              placeholder="Як тебе називати?"
              autoComplete="nickname"
              onChange={(e) => set('name', e.target.value)}
            />
          </label>
          <div role="group" aria-label="Аватар" className="flex flex-wrap gap-1.5">
            {AVATARS.map((a) => (
              <button
                key={a}
                aria-label={`Аватар ${a}`}
                aria-pressed={profile.avatar === a}
                onClick={() => set('avatar', a)}
                className={`size-11 rounded-xl border text-2xl transition ${
                  profile.avatar === a
                    ? 'border-accent bg-accent/20'
                    : 'border-line hover:border-accent'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Статус
            <input
              className={`${field} text-base font-normal`}
              value={profile.status}
              maxLength={60}
              placeholder="Напиши свій або вибери нижче"
              onChange={(e) => set('status', e.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <Chip
                key={s}
                on={profile.status === s}
                onClick={() => set('status', profile.status === s ? '' : s)}
              >
                {s}
              </Chip>
            ))}
          </div>
          <Button variant="primary" onClick={() => setEditing(false)}>
            Готово
          </Button>
        </div>
      ) : (
        <Button className="mt-4 justify-center" onClick={() => setEditing(true)}>
          Змінити ім’я, аватар і статус
        </Button>
      )}
    </Card>
  )
}

const PACE: Record<Plan['pace'], string> = {
  done: 'Усі теми вивчено. Лишилося повторювати й проходити пробні тести.',
  calm: 'Спокійний темп: вистачить часу й на повторення.',
  steady: 'Робочий темп. Головне — не пропускати тижні.',
  tight: 'Щільний графік: майже щодня нова тема. Починай із найважчих.',
  extreme:
    'Усе підряд не встигнути. Вибери теми, які дають найбільше балів, і познач ті, що вже знаєш.',
}

function ExamPlan({
  profile,
  set,
  progress,
}: {
  profile: Profile
  set: Set
  progress: SubjectProgress[]
}) {
  const plan = examPlan(profile, progress)
  const mine = progress.filter((s) => s.total > 0 && profile.planSubjects.includes(s.subject.id))
  const nice = (x: number) =>
    (x < 10 ? x.toFixed(1).replace(/\.0$/, '') : x.toFixed(0)).replace('.', ',')

  return (
    <Card className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Коли здаєш НМТ
        <input
          type="date"
          className={`${field} text-base font-normal`}
          value={profile.examDate}
          min={dayKey()}
          onChange={(e) => set('examDate', e.target.value)}
        />
      </label>
      {!plan && (
        <p className="text-muted text-sm">
          Ще не знаєш точної дати? Постав орієнтовну: у 2026 році основна сесія почалася 20 травня.
          Дату можна змінити будь-коли.
        </p>
      )}
      <div>
        <div className="mb-2 text-sm font-semibold">Рахувати предмети</div>
        <div className="flex flex-wrap gap-2">
          {progress
            .filter((s) => s.total > 0)
            .map(({ subject }) => {
              const on = profile.planSubjects.includes(subject.id)
              return (
                <Chip
                  key={subject.id}
                  on={on}
                  onClick={() =>
                    set(
                      'planSubjects',
                      on
                        ? profile.planSubjects.filter((x) => x !== subject.id)
                        : [...profile.planSubjects, subject.id],
                    )
                  }
                >
                  {subject.icon} {subject.short}
                </Chip>
              )
            })}
        </div>
      </div>

      {plan && plan.days < 0 && <p>Ця дата вже минула. Якщо НМТ ще попереду, вибери нову.</p>}
      {plan && plan.days === 0 && (
        <p className="text-xl font-semibold">НМТ сьогодні. Підготовка вже позаду, усе вийде! 🍀</p>
      )}
      {plan && plan.days > 0 && (
        <>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat value={plan.days} label={`${plural(plan.days, 'день', 'дні', 'днів')} до НМТ`} />
            <Stat
              value={plan.topicsLeft}
              label={`${plural(plan.topicsLeft, 'тема', 'теми', 'тем')} лишилося`}
            />
            <Stat value={nice(plan.perWeek)} label="тем на тиждень" />
          </div>
          {mine.length === 0 ? (
            <p className="text-muted">Вибери хоча б один предмет, щоб порахувати темп.</p>
          ) : (
            <>
              {plan.topicsLeft > 0 && (
                <p className="leading-relaxed">
                  {plan.everyDays >= 1.5
                    ? `Це приблизно одна тема на ${daysWord(Math.floor(plan.everyDays))}. `
                    : `Це приблизно ${topicsWord(Math.max(1, Math.ceil(1 / plan.everyDays)))} на день. `}
                  Нові теми варто закінчити до {longDate(plan.finishBy)}
                  {plan.reserve > 0 &&
                    `, а останні ${daysWord(plan.reserve)} лишити на повторення й пробні тести`}
                  .
                </p>
              )}
              <p className="bg-accent/15 rounded-2xl p-3">{PACE[plan.pace]}</p>
              {mine.map(
                (s) =>
                  s.next && (
                    <LinkButton key={s.subject.id} to={`/topic/${s.next.n}`}>
                      <span aria-hidden>{s.subject.icon}</span>
                      <span className="min-w-0">
                        <span className="text-muted block text-sm">Наступна тема</span>
                        {s.next.title}
                      </span>
                      <Aside>→</Aside>
                    </LinkButton>
                  ),
              )}
            </>
          )}
        </>
      )}
    </Card>
  )
}

function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="border-line rounded-2xl border px-2 py-3">
      <div className="font-sans text-3xl font-extralight tabular-nums">{value}</div>
      <div className="text-muted text-xs leading-tight">{label}</div>
    </div>
  )
}

function SubjectCard({ s, profile }: { s: SubjectProgress; profile: Profile }) {
  const r = rankOf(profile, s.subject.id)
  if (s.total === 0)
    return (
      <div className="glass flex min-h-14 items-center gap-3 px-5 py-3 opacity-50">
        <span aria-hidden>{s.subject.icon}</span> {s.subject.name}
        <Aside>скоро</Aside>
      </div>
    )
  const pct = s.value > 0 ? Math.max(1, Math.floor(s.value * 100)) : 0
  return (
    <LinkButton to={`/topics/${s.subject.id}`}>
      <span className="text-2xl" aria-hidden>
        {s.subject.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="mb-2 flex items-baseline justify-between gap-3">
          <b className="font-semibold">{s.subject.name}</b>
          <span className="tabular-nums">{pct}%</span>
        </span>
        <span className="flex">
          <ProgressBar value={s.value} />
        </span>
        <span className="mt-2 block text-sm">
          {r.icon} {r.name} · {r.xp} XP
          {r.next && (
            <span className="text-muted">
              {' '}
              · до «{r.next.name}» {r.left}
            </span>
          )}
        </span>
        <span className="text-muted mt-1 block text-sm">
          Вивчено {s.learned} з {s.total} {plural(s.total, 'теми', 'тем', 'тем')} · розв’язано{' '}
          {s.solved} {plural(s.solved, 'питання', 'питання', 'питань')}
        </span>
      </span>
    </LinkButton>
  )
}

const WEEKS = 15

function Activity({ profile, set }: { profile: Profile; set: Set }) {
  const today = dayKey()
  const done = profile.days[today] ?? 0
  const best = Object.entries(profile.days).reduce((a, [day, n]) => (n > a.n ? { day, n } : a), {
    day: '',
    n: 0,
  })
  const accuracy = profile.answered ? Math.round((profile.right / profile.answered) * 100) : 0
  const shade = (n: number) =>
    n === 0
      ? 'bg-line'
      : n < profile.dailyGoal / 2
        ? 'bg-accent/35'
        : n < profile.dailyGoal
          ? 'bg-accent/65'
          : 'bg-accent'

  return (
    <Card className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        <Stat value={dayStreak(profile.days, today)} label="серія днів зараз" />
        <Stat value={bestDayStreak(profile.days)} label="найдовша серія днів" />
        <Stat value={profile.answered} label="відповідей усього" />
        <Stat value={`${accuracy}%`} label="правильних" />
      </div>

      <div
        className="flex justify-between gap-1"
        role="img"
        aria-label={`Календар активності за ${WEEKS} тижнів`}
      >
        {calendar(profile.days, WEEKS, today).map((week, w) => (
          <div key={w} className="flex flex-1 flex-col gap-1">
            {week.map((d, k) => (
              <span
                key={k}
                title={d ? `${longDate(d.day)}: ${d.count}` : undefined}
                className={`aspect-square rounded-[4px] ${d ? shade(d.count) : ''}`}
              />
            ))}
          </div>
        ))}
      </div>
      {best.n > 0 && (
        <p className="text-muted text-sm">
          Рекордний день — {longDate(best.day)}: {best.n}{' '}
          {plural(best.n, 'відповідь', 'відповіді', 'відповідей')}. Найдовша серія правильних:{' '}
          {profile.bestStreak}.
        </p>
      )}

      <div>
        <div className="mb-2 flex items-center gap-3 text-sm">
          <b className="font-semibold">Ціль на день</b>
          <ProgressBar value={done / profile.dailyGoal} />
          <span className="text-muted">
            {done}/{profile.dailyGoal}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <Chip key={g} on={profile.dailyGoal === g} onClick={() => set('dailyGoal', g)}>
              {g}
            </Chip>
          ))}
        </div>
      </div>
    </Card>
  )
}

function Achievements({
  profile,
  learned,
  active,
}: {
  profile: Profile
  learned: number
  active: number
}) {
  const list = achievements(profile, learned, active)
  const got = list.filter((a) => a.have >= a.goal).length
  return (
    <>
      <p className="text-muted text-sm">
        Відкрито {got} з {list.length}
      </p>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {list.map((a) => {
          const on = a.have >= a.goal
          return (
            <div
              key={a.name}
              className={`glass flex flex-col gap-1 p-4 ${on ? 'border-accent!' : ''}`}
            >
              <span className={`text-3xl ${on ? '' : 'opacity-35 grayscale'}`} aria-hidden>
                {a.icon}
              </span>
              <b className="leading-tight font-semibold">{a.name}</b>
              <span className="text-muted text-xs leading-snug">{a.about}</span>
              <span className={`mt-auto pt-1 text-xs ${on ? 'text-accent-text' : 'text-muted'}`}>
                {on ? 'відкрито ✓' : a.goal > 1 ? `${a.have} з ${a.goal}` : 'ще попереду'}
              </span>
            </div>
          )
        })}
      </div>
    </>
  )
}

function Settings({ profile, set }: { profile: Profile; set: Set }) {
  const i = Math.max(
    0,
    THEMES.findIndex((t) => t.value === profile.theme),
  )
  return (
    <>
      <Toggle label="Звук" checked={profile.sound} onChange={(v) => set('sound', v)} />
      <Toggle
        label="Анімації"
        checked={profile.animations}
        onChange={(v) => set('animations', v)}
      />
      <Toggle label="Великий шрифт" checked={profile.bigText} onChange={(v) => set('bigText', v)} />
      <Button onClick={() => set('theme', THEMES[(i + 1) % THEMES.length].value)}>
        Тема
        <span className="ml-auto font-semibold">{THEMES[i].label}</span>
      </Button>
    </>
  )
}

function Account() {
  const { mode, email, signOut, signIn } = useAuth()
  const [askOut, setAskOut] = useState(false)
  return (
    <>
      {mode === 'cloud' && (
        <Button onClick={() => setAskOut(true)}>
          <span className="min-w-0 truncate">{email}</span>
          <span className="text-bad ml-auto shrink-0 font-semibold">Вийти</span>
        </Button>
      )}
      {mode === 'guest' && (
        <Button onClick={signIn}>
          <span className="min-w-0">
            Ви не ввійшли
            <span className="text-muted block text-sm">
              Прогрес зберігається лише в цьому браузері
            </span>
          </span>
          <span className="ml-auto shrink-0 font-semibold">Увійти →</span>
        </Button>
      )}
      {mode === 'local' && (
        <p className="text-muted text-sm">
          Локальний режим: ключі Supabase не задані, прогрес зберігається лише в цьому браузері.
        </p>
      )}
      <ConfirmDialog
        open={askOut}
        title="Вийти з акаунта?"
        confirmLabel="Вийти"
        cancelLabel="Залишитися"
        onConfirm={() => {
          setAskOut(false)
          void signOut()
        }}
        onCancel={() => setAskOut(false)}
      >
        Прогрес збережено в хмарі — після входу він повернеться.
      </ConfirmDialog>
    </>
  )
}
