// Контент вантажиться по темах: одразу — лише покажчик (src/generated/content-index.json),
// а теорія, питання й карти теми — окремим файлом, коли тему відкривають.
// Нова тема = нова папка content/<предмет>/topic-NN (покажчик оновлює npm run validate).
import {
  factsFile,
  funFactsFile,
  mapsFile,
  mediaFile,
  journeyFile,
  questionsFile,
  quotesFile,
  theoryFile,
  topicsFile,
  trapsFile,
  type MapLayer,
  type Media,
  type Question,
  type TopicPack,
} from './lib/schema'
import {
  SUBJECTS,
  subjectOf,
  localNumber,
  sectionKey,
  topicOf,
  type SubjectId,
} from './lib/subjects'
import mediaJson from '../content/hist-ua/media.json'
import histTopics from '../content/hist-ua/topics.json'
import mathTopics from '../content/math/topics.json'
import physTopics from '../content/phys/topics.json'
import ukrTopics from '../content/ukr/topics.json'
import contentIndex from './generated/content-index.json'

export { localNumber, sectionKey, subjectOf, topicOf }

/** Усі теми програми з наскрізними номерами: історія 1–32, математика 101–125 */
const TOPIC_FILES: Partial<Record<SubjectId, unknown>> = {
  'hist-ua': histTopics,
  math: mathTopics,
  ukr: ukrTopics,
  phys: physTopics,
}
const TOPICS = SUBJECTS.flatMap((s) =>
  topicsFile.parse(TOPIC_FILES[s.id] ?? []).map((t) => ({ ...t, n: s.base + t.n })),
)
export const topicsOf = (subject: SubjectId) => TOPICS.filter((t) => subjectOf(t.n).id === subject)
export const topicTitle = (n: number) => TOPICS.find((t) => t.n === n)?.title ?? `Тема ${n}`

/** Покажчик: які теми мають контент і скільки в них питань і розділів */
export const INDEX: Record<number, { questions: number; sections: number; journey?: boolean }> =
  Object.fromEntries(Object.entries(contentIndex.topics).map(([n, v]) => [Number(n), v]))
export const hasTopic = (n: number) => n in INDEX
/** Теми предмета, які вже мають контент */
export const readyTopics = (subject: SubjectId) =>
  Object.keys(INDEX)
    .map(Number)
    .filter((n) => subjectOf(n).id === subject)

/** Зображення з авторами й ліцензіями (public/media/…) — маленький файл, вантажиться одразу */
export const MEDIA: Record<string, Media> = Object.fromEntries(
  mediaFile.parse(mediaJson).map((m) => [m.id, m]),
)

// Цікаві факти невеликі й потрібні на головній («Факт дня») — вантажимо одразу
const funFiles: Record<string, unknown> = import.meta.glob('../content/*/topic-*/fun.json', {
  eager: true,
  import: 'default',
})
/** «../content/math/topic-18/fun.json» → 118 */
function topicOfPath(path: string) {
  const [, subject, n] = /content\/([^/]+)\/topic-(\d+)/.exec(path)!
  return (SUBJECTS.find((s) => s.id === subject)?.base ?? 0) + Number(n)
}

const ALL_FUN = Object.entries(funFiles)
  .flatMap(([path, data]) =>
    funFactsFile.parse(data).map((f) => ({ ...f, topic: topicOfPath(path) })),
  )
  .sort((a, b) => a.topic - b.topic)
export const funFacts = (subject: SubjectId) =>
  ALL_FUN.filter((f) => subjectOf(f.topic).id === subject)

/** «Факт дня»: один і той самий упродовж доби, наступного дня — інший */
export function factOfDay(subject: SubjectId, date = new Date()) {
  const facts = funFacts(subject)
  if (facts.length === 0) return null
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000)
  return facts[day % facts.length]
}

// ---- Теми, що вантажаться за потреби ----

type Loader = () => Promise<unknown>
// Параметри glob мають бути записані прямо у виклику — Vite розбирає їх статично
const lazy: Record<string, Loader> = import.meta.glob(
  [
    '../content/*/topic-*/facts.json',
    '../content/*/topic-*/theory.json',
    '../content/*/topic-*/questions.json',
    '../content/*/topic-*/maps.json',
    '../content/*/topic-*/quotes.json',
    '../content/*/topic-*/traps.json',
    '../content/*/topic-*/journey.json',
  ],
  { import: 'default' },
)
const pathOf = (n: number, name: string) =>
  `../content/${subjectOf(n).id}/topic-${String(localNumber(n)).padStart(2, '0')}/${name}.json`
const fileOf = (n: number, name: string) => lazy[pathOf(n, name)]?.() ?? Promise.resolve([])

/** Питання й шари карт уже завантажених тем — для пошуку за id */
export const BY_ID: Record<string, Question> = {}
export const MAPS: Record<string, MapLayer> = {}

const cache = new Map<number, Promise<TopicPack>>()

/** Завантажити тему (один раз; далі — з кешу). Результат придатний для React use(). */
export function loadPack(n: number): Promise<TopicPack> {
  let p = cache.get(n)
  if (!p) {
    p = Promise.all([
      fileOf(n, 'facts'),
      fileOf(n, 'theory'),
      fileOf(n, 'questions'),
      fileOf(n, 'maps'),
      fileOf(n, 'quotes'),
      fileOf(n, 'traps'),
      lazy[pathOf(n, 'journey')]?.() ?? Promise.resolve(null),
    ]).then(([facts, theory, questions, maps, quotes, traps, journey]) => {
      const pack: TopicPack = {
        topic: n,
        facts: factsFile.parse(facts),
        funFacts: ALL_FUN.filter((f) => f.topic === n),
        theory: theoryFile.parse(theory),
        questions: questionsFile.parse(questions).map((q) => ({ ...q, topic: n })),
        maps: mapsFile.parse(maps),
        quotes: quotesFile.parse(quotes),
        traps: trapsFile.parse(traps),
        journey: journeyFile.parse(journey),
      }
      for (const q of pack.questions) BY_ID[q.id] = q
      for (const l of pack.maps) MAPS[l.id] = l
      return pack
    })
    cache.set(n, p)
  }
  return p
}

/** Усі готові теми предмета — для бліцу, міксу, ігор і пробного НМТ */
export const loadAll = (subject: SubjectId = 'hist-ua') => loadTopics(readyTopics(subject))

const topicsCache = new Map<string, Promise<TopicPack[]>>()
/** Лише потрібні теми (наприклад, ті, де є помилки) */
export function loadTopics(ns: number[]): Promise<TopicPack[]> {
  const key = [...new Set(ns)]
    .filter(hasTopic)
    .sort((a, b) => a - b)
    .join(',')
  let p = topicsCache.get(key)
  if (!p) {
    p = Promise.all(key ? key.split(',').map((n) => loadPack(Number(n))) : [])
    topicsCache.set(key, p)
  }
  return p
}

/** Розділи теорії, до яких належать питання «Перевір себе» (для відновлення прогресу) */
export async function sectionsOfQuestions(ids: string[]): Promise<string[]> {
  const asked = new Set(ids)
  const packs = await loadTopics([...asked].map(topicOf))
  return packs.flatMap((p) =>
    p.theory
      .filter((s) => s.check.some((id) => asked.has(id)))
      .map((s) => sectionKey(p.topic, s.id)),
  )
}
