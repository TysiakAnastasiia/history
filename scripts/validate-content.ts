// Перевірка всього контенту за схемою: npm run validate (запускається і перед build).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { z } from 'zod'
import {
  coverageCheck,
  crossCheck,
  factsFile,
  funFactsFile,
  journeyFile,
  mapsFile,
  mediaFile,
  programFile,
  questionsFile,
  quotesFile,
  theoryFile,
  topicsFile,
  trapsFile,
  type TopicPack,
} from '../src/lib/schema.ts'
import { SUBJECTS } from '../src/lib/subjects.ts'

const errors: string[] = []

let root = ''

function load<T>(file: string, schema: z.ZodType<T>, fallback: T): T {
  const path = join(root, file)
  if (!existsSync(path)) return fallback
  let raw: unknown
  try {
    raw = JSON.parse(readFileSync(path, 'utf8'))
  } catch (e) {
    errors.push(`${path}: некоректний JSON — ${(e as Error).message}`)
    return fallback
  }
  const r = schema.safeParse(raw)
  if (!r.success) {
    for (const i of r.error.issues) errors.push(`${path} → ${i.path.join('.')}: ${i.message}`)
    return fallback
  }
  return r.data
}

interface Entry {
  questions: number
  sections: number
  journey: boolean
}
const index: Record<number, Entry> = {}
let topics = 0
let questions = 0
let covered = 0

for (const subject of SUBJECTS) {
  root = join('content', subject.id)
  if (!existsSync(root)) {
    if (subject.ready) errors.push(`${root}: немає папки предмета`)
    continue
  }
  const listed = new Set(load('topics.json', topicsFile, []).map((t) => t.n))
  const packs: TopicPack[] = readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^topic-\d{2}$/.test(d.name))
    .map((d) => ({
      topic: Number(d.name.slice(6)),
      facts: load(`${d.name}/facts.json`, factsFile, []),
      funFacts: load(`${d.name}/fun.json`, funFactsFile, []),
      theory: load(`${d.name}/theory.json`, theoryFile, []),
      questions: load(`${d.name}/questions.json`, questionsFile, []),
      maps: load(`${d.name}/maps.json`, mapsFile, []),
      traps: load(`${d.name}/traps.json`, trapsFile, []),
      quotes: load(`${d.name}/quotes.json`, quotesFile, []),
      journey: load(`${d.name}/journey.json`, journeyFile, null),
    }))
  const media = load('media.json', mediaFile, [])
  for (const m of media)
    if (!existsSync(join('public/media', m.file)))
      errors.push(`${root}/media.json → ${m.id}: немає файлу public/media/${m.file}`)
  errors.push(...crossCheck(packs, media).map((e) => `${subject.name}: ${e}`))

  for (const p of packs) {
    const dir = `topic-${String(p.topic).padStart(2, '0')}`
    if (!listed.has(p.topic)) errors.push(`${root}/${dir}: теми немає в topics.json`)
    const prefix = `${subject.id}.t${String(p.topic).padStart(2, '0')}.`
    for (const q of p.questions)
      if (!q.id.startsWith(prefix))
        errors.push(`${root}/${dir}: id «${q.id}» не починається з ${prefix}`)
    // Покриття програми: для тем, де є program.json
    const program = load(`${dir}/program.json`, programFile.nullable(), null)
    if (program) {
      covered++
      errors.push(...coverageCheck(p.topic, program, p))
    }
    topics++
    questions += p.questions.length
    if (p.questions.length + p.theory.length > 0)
      index[subject.base + p.topic] = {
        questions: p.questions.length,
        sections: p.theory.length,
        journey: !!p.journey,
      }
  }
}

if (errors.length) {
  console.error(
    `✗ Контент містить помилки (${errors.length}):\n` + errors.map((e) => '  ' + e).join('\n'),
  )
  process.exit(1)
}
// Покажчик для застосунку: які теми мають контент (сам контент вантажиться по темах)
mkdirSync('src/generated', { recursive: true })
writeFileSync('src/generated/content-index.json', `${JSON.stringify({ topics: index }, null, 2)}\n`)

console.log(
  `✓ Контент у порядку: тем ${topics}, питань ${questions}, програму покрито повністю в темах: ${covered}`,
)
