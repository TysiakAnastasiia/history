import type { Profile } from './storage'
import type { SubjectId } from './subjects'

export interface Rank {
  name: string
  icon: string
  from: number
}

/** Пороги однакові для всіх предметів, назви — свої */
const STEPS = [0, 100, 300, 600, 1000, 2500, 5000, 10000]
const ladder = (names: [icon: string, name: string][]): Rank[] =>
  names.map(([icon, name], i) => ({ icon, name, from: STEPS[i] }))

export const RANKS: Record<SubjectId, Rank[]> = {
  'hist-ua': ladder([
    ['🌾', 'Селянин'],
    ['🐎', 'Козак'],
    ['🛡️', 'Сотник'],
    ['🪶', 'Полковник'],
    ['🎖️', 'Гетьман'],
    ['🏰', 'Князь'],
    ['👑', 'Король Русі'],
    ['🌟', 'Легенда НМТ'],
  ]),
  math: ladder([
    ['🖐️', 'Лічу на пальцях'],
    ['🧮', 'Рахівник'],
    ['📏', 'Землемір'],
    ['📐', 'Геометр'],
    ['✖️', 'Алгебраїст'],
    ['🔺', 'Учень Піфагора'],
    ['🏛️', 'Друг Архімеда'],
    ['🌟', 'Легенда НМТ'],
  ]),
  ukr: ladder([
    ['🔤', 'Абетник'],
    ['📖', 'Читач'],
    ['🖋️', 'Писар'],
    ['📜', 'Літописець'],
    ['🔍', 'Коректор'],
    ['📰', 'Редактор'],
    ['🎓', 'Мовознавець'],
    ['🌟', 'Легенда НМТ'],
  ]),
  phys: ladder([
    ['🍎', 'Яблуко Ньютона'],
    ['🔭', 'Спостерігач'],
    ['🧪', 'Лаборант'],
    ['⚙️', 'Механік'],
    ['💡', 'Винахідник'],
    ['🧲', 'Експериментатор'],
    ['🏅', 'Нобелівський лауреат'],
    ['🌟', 'Легенда НМТ'],
  ]),
}

/** XP, зароблені на предметі */
export const subjectXp = (p: Profile, subject: SubjectId = p.subject) => p.xpBy[subject] ?? 0

/** Звання з предмета і прогрес (0..1) до наступного */
export function rankOf(p: Profile, subject: SubjectId = p.subject) {
  const xp = subjectXp(p, subject)
  const ranks = RANKS[subject]
  const i = ranks.findLastIndex((r) => xp >= r.from)
  const cur = ranks[i]
  const next = ranks[i + 1]
  return {
    ...cur,
    xp,
    next,
    left: next ? next.from - xp : 0,
    progress: next ? (xp - cur.from) / (next.from - cur.from) : 1,
  }
}

/** Зараховує зміну загальних XP предмету (за замовчуванням — відкритому) */
export function creditXp(before: Profile, after: Profile, subject: SubjectId = after.subject) {
  const delta = after.xp - before.xp
  if (delta === 0) return after
  return {
    ...after,
    xpBy: { ...after.xpBy, [subject]: Math.max(0, subjectXp(after, subject) + delta) },
  }
}

/** До появи предметів усі XP були з історії */
export const withSubjectXp = (p: Profile): Profile =>
  p.xp > 0 && Object.keys(p.xpBy).length === 0 ? { ...p, xpBy: { 'hist-ua': p.xp } } : p
