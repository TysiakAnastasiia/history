// Прогрес предметів і план до НМТ: з’єднує розрахунки (progress.ts) з переліком тем (content.ts)
import { INDEX, topicsOf } from '../content'
import { makePlan, topicProgress } from './progress'
import type { Profile } from './storage'
import { SUBJECTS, type Subject } from './subjects'

export interface SubjectProgress {
  subject: Subject
  /** тем у програмі; 0 — предмет ще не готовий */
  total: number
  learned: number
  /** 0..1 — середнє за всіма темами програми */
  value: number
  solved: number
  /** перша невивчена тема, яка вже має контент */
  next?: { n: number; title: string }
}

export function subjectProgress(p: Profile, subject: Subject): SubjectProgress {
  const topics = topicsOf(subject.id)
  const list = topics.map((t) => ({ ...t, p: topicProgress(p, t.n, INDEX[t.n]) }))
  return {
    subject,
    total: topics.length,
    learned: list.filter((t) => t.p.learned).length,
    value: list.length ? list.reduce((s, t) => s + t.p.value, 0) / list.length : 0,
    solved: list.reduce((s, t) => s + t.p.solved, 0),
    next: list.find((t) => !t.p.learned && INDEX[t.n]),
  }
}

export const allProgress = (p: Profile) => SUBJECTS.map((s) => subjectProgress(p, s))

/** План за вибраними предметами; null — дату не вибрано */
export function examPlan(p: Profile, progress = allProgress(p)) {
  const mine = progress.filter((s) => s.total > 0 && p.planSubjects.includes(s.subject.id))
  return makePlan(
    p.examDate,
    mine.reduce((s, x) => s + x.total - x.learned, 0),
  )
}
