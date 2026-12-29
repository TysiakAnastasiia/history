import type { SupabaseClient } from '@supabase/supabase-js'
import type { SubjectId } from './subjects'

export type Theme = 'system' | 'light' | 'dark'

export interface Profile {
  /** усього, з усіх предметів */
  xp: number
  /** XP за предметами: від них залежать звання */
  xpBy: Partial<Record<SubjectId, number>>
  /** рекорд бліцу */
  blitz: number
  /** найдовша серія правильних відповідей */
  bestStreak: number
  /** id прочитаних розділів теорії */
  read: string[]
  /** id питань, на які остання відповідь була неправильна (для «роботи над помилками») */
  mistakes: string[]
  /** обрані цікаві факти */
  favorites: string[]
  /** найкращий результат пробного НМТ, у балах */
  examBest: number
  /** рекорди ігор: id гри → найкращий результат */
  gameRecords: Record<string, number>
  sound: boolean
  animations: boolean
  bigText: boolean
  theme: Theme

  /** ім’я, аватар і статус у профілі */
  name: string
  avatar: string
  status: string
  /** дата НМТ «2027-05-20»; порожньо — не вибрано */
  examDate: string
  /** предмет, відкритий на головній */
  subject: SubjectId
  /** предмети, які рахуємо в плані до НМТ */
  planSubjects: SubjectId[]
  /** теми, позначені «я це вже знаю» (наскрізні номери) */
  known: number[]
  /** номер теми → номери питань, на які остання відповідь правильна */
  solved: Record<number, number[]>
  /** відповідей за день: «2026-12-29» → 25 */
  days: Record<string, number>
  /** ціль на день, відповідей */
  dailyGoal: number
  answered: number
  right: number
  /** чи відновлено прогрес за старими спробами (див. restoreFromAttempts) */
  restored: boolean
}

export const DEFAULT_PROFILE: Profile = {
  xp: 0,
  xpBy: {},
  blitz: 0,
  bestStreak: 0,
  read: [],
  mistakes: [],
  favorites: [],
  examBest: 0,
  gameRecords: {},
  sound: true,
  animations: true,
  bigText: false,
  theme: 'system',
  name: '',
  avatar: '🐱',
  status: '',
  examDate: '',
  subject: 'hist-ua',
  planSubjects: ['hist-ua', 'math'],
  known: [],
  solved: {},
  days: {},
  dailyGoal: 20,
  answered: 0,
  right: 0,
  restored: false,
}

// Єдиний інтерфейс сховища: екрани не знають, де лежать дані.
export interface Store {
  mode: 'local' | 'cloud'
  load(): Promise<Profile>
  save(p: Profile): Promise<void>
  attempt(itemId: string, game: string, correct: boolean): Promise<void>
}

// ---- Локальне сховище браузера ----

/** Прогрес без входу (до появи акаунтів і в режимі без ключів Supabase) */
const GUEST_KEY = 'history-profile'
/** Офлайн-кеш конкретного користувача */
const cacheKey = (uid: string) => `history-profile:${uid}`

function readLocal(key: string): Profile | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : null
  } catch {
    return null
  }
}

function writeLocal(key: string, p: Profile) {
  try {
    localStorage.setItem(key, JSON.stringify(p))
  } catch {
    /* приватний режим тощо: працюємо без збереження */
  }
}

/** Режим розробки без ключів Supabase: усе лише в браузері */
export const localStore: Store = {
  mode: 'local',
  async load() {
    return readLocal(GUEST_KEY) ?? DEFAULT_PROFILE
  },
  async save(p) {
    writeLocal(GUEST_KEY, p)
  },
  async attempt() {
    /* локально історію спроб не ведемо */
  },
}

// ---- Хмара (Supabase) ----

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
let client: Promise<SupabaseClient | null> | null = null

/** Клієнт Supabase вантажиться лише коли потрібен (бібліотека важка). null — ключі не задані. */
export function getSupabase() {
  client ??=
    url && key
      ? import('@supabase/supabase-js').then(({ createClient }) => createClient(url, key))
      : Promise.resolve(null)
  return client
}

const diff = (now: string[], before: string[]) => ({
  added: now.filter((x) => !before.includes(x)),
  removed: before.filter((x) => !now.includes(x)),
})

/**
 * Одноразове відновлення: до появи профілю розв’язані питання й активність окремо не зберігалися,
 * а прочитані розділи різних тем мали однакові id (s1, s2…). Усе це є в журналі спроб.
 * Якщо журнал не прочитався, спробуємо під час наступного входу.
 */
async function restoreFromAttempts(sb: SupabaseClient, uid: string, p: Profile): Promise<Profile> {
  const PAGE = 1000
  const rows: { item_id: string; game: string; correct: boolean; created_at: string }[] = []
  try {
    for (let from = 0; ; from += PAGE) {
      const res = await sb
        .from('attempts')
        .select('item_id,game,correct,created_at')
        .eq('user_id', uid)
        .order('id')
        .range(from, from + PAGE - 1)
      if (res.error) return p
      rows.push(...res.data)
      if (res.data.length < PAGE) break
    }
    const [{ applyAnswers, dayKey }, { sectionsOfQuestions }] = await Promise.all([
      import('./progress'),
      import('../content'),
    ])
    const fresh = rows.reduce(
      (acc, r) =>
        applyAnswers(acc, [{ id: r.item_id, ok: r.correct }], dayKey(new Date(r.created_at))),
      { ...p, solved: {}, days: {}, answered: 0, right: 0 },
    )
    const read = await sectionsOfQuestions(
      rows.filter((r) => r.game === 'theory-check').map((r) => r.item_id),
    )
    return {
      ...p,
      solved: { ...fresh.solved, ...p.solved },
      days: { ...p.days, ...fresh.days },
      answered: Math.max(p.answered, fresh.answered),
      right: Math.max(p.right, fresh.right),
      read: [...new Set([...p.read, ...read])],
      restored: true,
    }
  } catch {
    return p
  }
}

/**
 * Хмарне сховище. Джерело правди — база даних:
 * profiles (XP, рекорди, налаштування), lesson_progress (прочитані розділи), favorites (обрані факти).
 * Локальна копія — лише кеш для офлайн-доступу.
 */
export function cloudStore(sb: SupabaseClient, uid: string): Store {
  // Що вже лежить у базі: від цього рахуємо, які рядки додати чи видалити
  let synced: Pick<Profile, 'read' | 'favorites'> = { read: [], favorites: [] }
  // Прогрес без входу переноситься лише один раз, у перший акаунт
  let migrating = false

  return {
    mode: 'cloud',

    async load() {
      try {
        const [prof, read, fav] = await Promise.all([
          sb.from('profiles').select('xp,blitz_record,settings').eq('id', uid).maybeSingle(),
          sb.from('lesson_progress').select('section_id').eq('user_id', uid),
          sb.from('favorites').select('fact_id').eq('user_id', uid),
        ])
        if (prof.error || read.error || fav.error) throw prof.error ?? read.error ?? fav.error

        if (!prof.data) {
          // Перший вхід: переносимо в хмару прогрес, накопичений у браузері без входу
          synced = { read: [], favorites: [] }
          const guest = readLocal(GUEST_KEY)
          migrating = guest !== null
          return guest ?? DEFAULT_PROFILE
        }
        const p: Profile = {
          ...DEFAULT_PROFILE,
          ...(prof.data.settings ?? {}),
          xp: prof.data.xp,
          blitz: prof.data.blitz_record,
          read: read.data.map((r) => r.section_id as string),
          favorites: fav.data.map((f) => f.fact_id as string),
        }
        synced = { read: p.read, favorites: p.favorites }
        const full = p.restored ? p : await restoreFromAttempts(sb, uid, p)
        writeLocal(cacheKey(uid), full)
        return full
      } catch {
        // Немає інтернету: показуємо останню збережену копію
        const cached = readLocal(cacheKey(uid))
        if (cached) synced = { read: cached.read, favorites: cached.favorites }
        return cached ?? DEFAULT_PROFILE
      }
    },

    async save(p) {
      writeLocal(cacheKey(uid), p)
      // read і favorites — в окремих таблицях; у settings зберігаємо решту
      const { xp, blitz, read: _r, favorites: _f, ...settings } = p
      void _r
      void _f
      const res = await sb.from('profiles').upsert({
        id: uid,
        xp,
        blitz_record: blitz,
        settings,
        updated_at: new Date().toISOString(),
      })
      if (res.error) return // офлайн: спробуємо під час наступного збереження

      const r = diff(p.read, synced.read)
      const f = diff(p.favorites, synced.favorites)
      const ops = await Promise.all([
        r.added.length &&
          sb.from('lesson_progress').upsert(
            r.added.map((section_id) => ({ user_id: uid, section_id })),
            {
              ignoreDuplicates: true,
            },
          ),
        r.removed.length &&
          sb.from('lesson_progress').delete().eq('user_id', uid).in('section_id', r.removed),
        f.added.length &&
          sb.from('favorites').upsert(
            f.added.map((fact_id) => ({ user_id: uid, fact_id })),
            {
              ignoreDuplicates: true,
            },
          ),
        f.removed.length &&
          sb.from('favorites').delete().eq('user_id', uid).in('fact_id', f.removed),
      ])
      if (ops.every((o) => !o || !o.error)) {
        synced = { read: p.read, favorites: p.favorites }
        if (migrating) {
          migrating = false
          try {
            localStorage.removeItem(GUEST_KEY)
          } catch {
            /* немає доступу до сховища — не страшно */
          }
        }
      }
    },

    async attempt(itemId, game, correct) {
      await sb.from('attempts').insert({ user_id: uid, item_id: itemId, game, correct })
    },
  }
}
