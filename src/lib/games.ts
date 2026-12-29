import type { IconName } from '../components/Icon'
import type { SubjectId } from './subjects'

interface GameInfo {
  to: string
  name: string
  about: string
  icon: IconName
  /** як показати рекорд */
  record?: (v: number) => string
  recordKey?: string
}

const HISTORY_GAMES: GameInfo[] = [
  {
    to: '/games/journey',
    name: 'Подорож епохами',
    about: 'Мандрівка в часі з котом: розмови з князями, артефакти, бос епохи',
    icon: 'map',
  },
  { to: '/blitz', name: 'Бліц 60 секунд', about: 'Скільки встигнеш за хвилину', icon: 'bolt' },
  {
    to: '/games/memory',
    name: 'Картки на пам’ять',
    about: 'Запам’ятай і знайди пари «дата + подія»',
    icon: 'cards',
    recordKey: 'memory',
    record: (v) => `рекорд: ${v} помилок`,
  },
  {
    to: '/games/chronology',
    name: 'Хронологія',
    about: 'Розстав події по порядку',
    icon: 'timeline',
    recordKey: 'chronology',
    record: (v) => `серія: ${v}`,
  },
  {
    to: '/games/whoami',
    name: 'Хто я?',
    about: 'Вгадай діяча за підказками',
    icon: 'person',
    recordKey: 'whoami',
    record: (v) => `серія: ${v}`,
  },
  {
    to: '/games/whosaid',
    name: 'Хто це сказав?',
    about: 'Знайди автора цитати',
    icon: 'quote',
    recordKey: 'whosaid',
    record: (v) => `рекорд: ${v}/8`,
  },
  {
    to: '/games/fillgap',
    name: 'Заповни пропуск',
    about: 'Рік, термін чи діяч',
    icon: 'gap',
    recordKey: 'fillgap',
    record: (v) => `рекорд: ${v}/10`,
  },
  {
    to: '/games/hangman',
    name: 'Шибениця',
    about: 'Терміни за визначенням',
    icon: 'letters',
    recordKey: 'hangman',
    record: (v) => `серія: ${v}`,
  },
  {
    to: '/games/crossword',
    name: 'Кросворд',
    about: 'Терміни й діячі — по темі чи змішаний',
    icon: 'grid',
    recordKey: 'crossword',
    record: (v) => `розгадано: ${v}`,
  },
  {
    to: '/games/battleship',
    name: 'Морський бій',
    about: 'Постріл — правильна пара «дата + подія»',
    icon: 'anchor',
    recordKey: 'battleship',
    record: (v) => `перемог: ${v}`,
  },
  {
    to: '/games/fortress',
    name: 'Захист фортеці',
    about: 'Відбивай хвилі ворогів відповідями',
    icon: 'castle',
    recordKey: 'fortress',
    record: (v) => `рекорд: ${v} хвиль`,
  },
]

/** Рекорди ігор окремі для кожного предмета; в історії ключ без суфікса (так було завжди) */
export const recordKey = (game: string, subject: SubjectId) =>
  subject === 'hist-ua' ? game : `${game}-${subject}`

export const JOURNEY: Record<SubjectId, { name: string; about: string; intro: string }> = {
  'hist-ua': {
    name: 'Подорож епохами',
    about: 'Мандрівка в часі з котом: розмови з князями, артефакти, бос епохи',
    intro:
      'Ти — мандрівник у часі, кіт-козак — твій провідник. Зустрічай князів і літописців, відповідай на їхні запитання й збирай артефакти епох.',
  },
  math: {
    name: 'Подорож у світ чисел',
    about: 'Мандрівка з котом до великих математиків: задачі, артефакти, бос',
    intro:
      'Кіт-провідник веде тебе до людей, які придумали цю математику. Розв’язуй їхні задачі, збирай артефакти й перемагай боса.',
  },
  ukr: {
    name: 'Подорож слова',
    about: 'Мандрівка з котом історією письма й правопису',
    intro:
      'Кіт-провідник веде тебе стежками українського письма. Розв’язуй мовні загадки, збирай артефакти й перемагай боса.',
  },
  phys: {
    name: 'Подорож у науку',
    about: 'Мандрівка з котом до великих фізиків: досліди, артефакти, бос',
    intro:
      'Кіт-провідник веде тебе до лабораторій, де відкривали закони фізики. Розв’язуй задачі, збирай артефакти й перемагай боса.',
  },
}

/** Ігри, що будуються на картках, термінах, діячах і питаннях будь-якого предмета */
function commonGames(subject: Exclude<SubjectId, 'hist-ua'>): GameInfo[] {
  const key = (game: string) => recordKey(game, subject)
  const text = {
    math: { blitz: 'Короткі задачі', pairs: 'формула + назва', words: 'Математичні терміни' },
    ukr: { blitz: 'Короткі питання', pairs: 'правило + приклад', words: 'Мовознавчі терміни' },
    phys: { blitz: 'Короткі задачі', pairs: 'формула + назва', words: 'Фізичні терміни' },
  }[subject]
  return [
    { to: '/games/journey', ...JOURNEY[subject], icon: 'map' },
    {
      to: '/games/find-error',
      name: 'Знайди помилку',
      about:
        subject === 'ukr'
          ? 'Лише в одному рядку написано неправильно. У якому?'
          : 'В одному кроці розв’язання помилка. У якому?',
      icon: 'target',
      recordKey: key('traps'),
      record: (v) => `рекорд: ${v}/8`,
    },
    {
      to: '/games/hangman',
      name: 'Шибениця',
      about: `${text.words} за визначенням`,
      icon: 'letters',
      recordKey: key('hangman'),
      record: (v) => `серія: ${v}`,
    },
    {
      to: '/games/formulas',
      name: subject === 'ukr' ? 'Пари правил' : 'Пари формул',
      about: `Запам’ятай і знайди пари «${text.pairs}»`,
      icon: 'cards',
      recordKey: key('memory'),
      record: (v) => `рекорд: ${v} помилок`,
    },
    {
      to: '/blitz',
      name: 'Бліц 60 секунд',
      about: `${text.blitz}: скільки встигнеш за хвилину`,
      icon: 'bolt',
      recordKey: key('blitz'),
      record: (v) => `рекорд: ${v}`,
    },
    {
      to: '/games/fortress',
      name: 'Захист фортеці',
      about: 'Відбивай хвилі ворогів правильними відповідями',
      icon: 'castle',
      recordKey: key('fortress'),
      record: (v) => `рекорд: ${v} хвиль`,
    },
    {
      to: '/games/crossword',
      name: 'Кросворд',
      about: 'Терміни — по темі чи змішаний',
      icon: 'grid',
      recordKey: key('crossword'),
      record: (v) => `розгадано: ${v}`,
    },
    {
      to: '/games/whoami',
      name: 'Хто я?',
      about: 'Вгадай науковця за підказками',
      icon: 'person',
      recordKey: key('whoami'),
      record: (v) => `серія: ${v}`,
    },
  ]
}

export const gamesOf = (subject: SubjectId) =>
  subject === 'hist-ua' ? HISTORY_GAMES : commonGames(subject)
export const gamesCount = (subject: SubjectId) => gamesOf(subject).length
