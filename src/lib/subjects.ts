// Предмети тренажера. Файл без залежностей: його використовує і scripts/validate-content.ts.

export type SubjectId = 'hist-ua' | 'math' | 'ukr' | 'phys'

export interface Subject {
  /** папка в content/ і початок id: «math.t18.q001» */
  id: SubjectId
  /**
   * Наскрізний номер теми в застосунку = base + номер у предметі:
   * історія 1–32, математика 101–125. Адреси виду /topic/118 лишаються короткими.
   */
  base: number
  name: string
  /** заголовок на головній: звичайний рядок і виділений (може бути порожнім) */
  title: [string, string]
  short: string
  icon: string
  /** чи є контент */
  ready: boolean
}

export const SUBJECTS: Subject[] = [
  {
    id: 'hist-ua',
    base: 0,
    name: 'Історія України',
    title: ['Історія', 'України'],
    short: 'Історія',
    icon: '🏰',
    ready: true,
  },
  {
    id: 'math',
    base: 100,
    name: 'Математика',
    title: ['Математика', ''],
    short: 'Математика',
    icon: '📐',
    ready: true,
  },
  {
    id: 'ukr',
    base: 200,
    name: 'Українська мова',
    title: ['Українська', 'мова'],
    short: 'Українська',
    icon: '✍️',
    ready: false,
  },
  {
    id: 'phys',
    base: 300,
    name: 'Фізика',
    title: ['Фізика', ''],
    short: 'Фізика',
    icon: '⚛️',
    ready: false,
  },
]

export const subjectById = (id: string): Subject => SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0]
/** Предмет за наскрізним номером теми */
export const subjectOf = (n: number): Subject => SUBJECTS.findLast((s) => n > s.base) ?? SUBJECTS[0]
/** Номер теми всередині предмета: 118 → 18 */
export const localNumber = (n: number) => n - subjectOf(n).base

const pad = (n: number) => String(n).padStart(2, '0')
/** Початок id усього, що належить темі: 118 → «math.t18.» */
export const topicPrefix = (n: number) => `${subjectOf(n).id}.t${pad(localNumber(n))}.`
/** Прочитаний розділ теорії. Самі id розділів (s1, s2…) повторюються в різних темах */
export const sectionKey = (n: number, section: string) => topicPrefix(n) + section

/** «math.t18.q001» → 118; 0 — якщо id не від теми */
export function topicOf(id: string): number {
  const m = /^(.+)\.t(\d+)\./.exec(id)
  const s = m && SUBJECTS.find((x) => x.id === m[1])
  return s ? s.base + Number(m[2]) : 0
}
