// Розрахунок прогресу, плану до НМТ і досягнень. Лише чисті функції: без React і контенту.
import type { Profile } from './storage'
import { topicOf, topicPrefix } from './subjects'

export interface TopicInfo {
  questions: number
  sections: number
}

/** Скільки питань теми треба розв’язати правильно, щоб вважати практику пройденою */
export const PRACTICE_GOAL = 0.6

const DAY = 86_400_000
/** Календарний день за місцевим часом: «2027-05-20» */
export function dayKey(d = new Date()) {
  const p = (x: number) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
/** Номер дня: різниця двох номерів не залежить від переведення годинника */
const dayNumber = (key: string) => Math.round(Date.parse(`${key}T00:00:00Z`) / DAY)
const keyOf = (n: number) => new Date(n * DAY).toISOString().slice(0, 10)
export const isDay = (key: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(key) && Number.isFinite(dayNumber(key))

/** Відповіді → розв’язані питання, помилки, активність за день, точність */
export function applyAnswers(
  p: Profile,
  answers: { id: string; ok: boolean }[],
  day = dayKey(),
): Profile {
  const solved = { ...p.solved }
  const mistakes = new Set(p.mistakes)
  let right = 0
  for (const { id, ok } of answers) {
    if (ok) {
      right++
      mistakes.delete(id)
    } else mistakes.add(id)
    const q = /\.q(\d+)$/.exec(id)
    const n = topicOf(id)
    if (!q || !n) continue
    const set = new Set(solved[n])
    if (ok) set.add(Number(q[1]))
    else set.delete(Number(q[1]))
    solved[n] = [...set].sort((a, b) => a - b)
  }
  return {
    ...p,
    solved,
    mistakes: [...mistakes],
    answered: p.answered + answers.length,
    right: p.right + right,
    days: { ...p.days, [day]: (p.days[day] ?? 0) + answers.length },
  }
}

export interface TopicProgress {
  read: number
  solved: number
  /** скільки питань треба для повної практики */
  goal: number
  /** 0..1 */
  value: number
  learned: boolean
}

export function topicProgress(p: Profile, n: number, info?: TopicInfo): TopicProgress {
  const prefix = topicPrefix(n)
  const read = p.read.filter((id) => id.startsWith(prefix)).length
  const solved = p.solved[n]?.length ?? 0
  const goal = info ? Math.ceil(info.questions * PRACTICE_GOAL) : 0
  const known = p.known.includes(n)
  const parts: number[] = []
  if (info?.sections) parts.push(Math.min(1, read / info.sections))
  if (goal) parts.push(Math.min(1, solved / goal))
  const value = known ? 1 : parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 0
  return { read, solved, goal, value, learned: value >= 1 }
}

/** «Я вже знаю цю тему» — увімкнути чи зняти */
export const toggleKnown = (p: Profile, n: number): Profile => ({
  ...p,
  known: p.known.includes(n) ? p.known.filter((x) => x !== n) : [...p.known, n],
})

// ---- План до НМТ ----

export interface Plan {
  /** днів до іспиту; 0 — сьогодні, від’ємне — минув */
  days: number
  /** останні дні лише на повторення й пробні тести */
  reserve: number
  topicsLeft: number
  perWeek: number
  /** одна тема на стільки днів */
  everyDays: number
  pace: 'done' | 'calm' | 'steady' | 'tight' | 'extreme'
  /** до якого дня пройти всі теми */
  finishBy: string
}

export function makePlan(examDate: string, topicsLeft: number, today = dayKey()): Plan | null {
  if (!isDay(examDate)) return null
  const days = dayNumber(examDate) - dayNumber(today)
  const reserve = days >= 21 ? Math.min(21, Math.round(days * 0.15)) : days >= 7 ? 2 : 0
  const study = Math.max(1, days - reserve)
  const perWeek = (topicsLeft / study) * 7
  return {
    days,
    reserve,
    topicsLeft,
    perWeek,
    everyDays: topicsLeft ? study / topicsLeft : 0,
    pace:
      topicsLeft === 0
        ? 'done'
        : perWeek <= 2
          ? 'calm'
          : perWeek <= 4
            ? 'steady'
            : perWeek <= 7
              ? 'tight'
              : 'extreme',
    finishBy: keyOf(dayNumber(today) + Math.max(0, days - reserve)),
  }
}

// ---- Активність ----

/** Скільки днів поспіль є відповіді. Сьогодні ще не займалися — серія не згоріла */
export function dayStreak(days: Record<string, number>, today = dayKey()) {
  let n = dayNumber(today)
  if (!days[today]) n--
  let streak = 0
  while (days[keyOf(n)]) {
    streak++
    n--
  }
  return streak
}

export function bestDayStreak(days: Record<string, number>) {
  const ns = Object.keys(days)
    .filter((d) => isDay(d) && days[d] > 0)
    .map(dayNumber)
    .sort((a, b) => a - b)
  let best = 0
  let cur = 0
  ns.forEach((n, i) => {
    cur = i > 0 && ns[i - 1] === n - 1 ? cur + 1 : 1
    best = Math.max(best, cur)
  })
  return best
}

/** Останні тижні для календаря: стовпці — тижні з понеділка; null — майбутні дні */
export function calendar(days: Record<string, number>, weeks: number, today = dayKey()) {
  const t = dayNumber(today)
  const weekday = (new Date(t * DAY).getUTCDay() + 6) % 7
  const start = t - weekday - (weeks - 1) * 7
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const n = start + w * 7 + d
      return n > t ? null : { day: keyOf(n), count: days[keyOf(n)] ?? 0 }
    }),
  )
}

// ---- Досягнення ----

export interface Achievement {
  icon: string
  name: string
  about: string
  have: number
  goal: number
}

export function achievements(p: Profile, learned: number, activeSubjects: number): Achievement[] {
  const best = bestDayStreak(p.days)
  const a = (icon: string, name: string, about: string, have: number, goal: number) => ({
    icon,
    name,
    about,
    have: Math.min(have, goal),
    goal,
  })
  const records = (start: string) =>
    Object.entries(p.gameRecords)
      .filter(([k]) => k.startsWith(start))
      .map(([, v]) => v)
  const bosses = Object.keys(p.gameRecords).filter((k) => /^journey:\d+:boss$/.test(k)).length
  const bestOf = (game: string, base = 0) => Math.max(base, ...records(`${game}-`))
  return [
    a('🐣', 'Перший крок', 'Дати першу відповідь', p.answered, 1),
    a('💯', 'Сотня', '100 відповідей', p.answered, 100),
    a('🏋️', 'Важка атлетика', '1000 відповідей', p.answered, 1000),
    a('✨', 'Три дні поспіль', 'Займатися 3 дні без перерви', best, 3),
    a('🔥', 'Тиждень у вогні', '7 днів поспіль', best, 7),
    a('🌋', 'Місяць без зупинки', '30 днів поспіль', best, 30),
    a('🎯', 'Снайпер', '10 правильних відповідей поспіль', p.bestStreak, 10),
    a('🦅', 'Без промаху', '25 правильних відповідей поспіль', p.bestStreak, 25),
    a('📗', 'Перша тема', 'Вивчити тему повністю', learned, 1),
    a('📚', 'Полиця знань', 'Вивчити 10 тем', learned, 10),
    a('🧭', 'Багатоборець', 'Розв’язувати питання з двох предметів', activeSubjects, 2),
    a('⚡', 'Блискавка', '20 правильних у бліці', bestOf('blitz', p.blitz), 20),
    a('🎓', 'Генеральна репетиція', '40 балів на пробному НМТ з історії', p.examBest, 40),
    a(
      '🧠',
      'Пам’ять слона',
      'Знайти всі пари формул чи правил без помилок',
      records('memory-').some((v) => v === 0) ? 1 : 0,
      1,
    ),
    a(
      '🧹',
      'Чистий аркуш',
      '50 відповідей і жодної невиправленої помилки',
      p.answered >= 50 && p.mistakes.length === 0 ? 1 : 0,
      1,
    ),
    a('🔎', 'Пильне око', 'Знайти 8 помилок із 8', bestOf('traps'), 8),
    a('🐉', 'Переможець босів', 'Здолати трьох босів у подорожах', bosses, 3),
    a('💎', 'Колекціонер', 'Зберегти 5 цікавих фактів', p.favorites.length, 5),
  ]
}
