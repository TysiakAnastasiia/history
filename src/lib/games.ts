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

const MATH_GAMES: GameInfo[] = [
  {
    to: '/blitz',
    name: 'Бліц на формули',
    about: 'Короткі питання: скільки встигнеш за хвилину',
    icon: 'bolt',
    recordKey: 'blitz-math',
    record: (v) => `рекорд: ${v}`,
  },
  {
    to: '/games/formulas',
    name: 'Пари формул',
    about: 'Запам’ятай і знайди пари «формула + назва»',
    icon: 'cards',
    recordKey: 'memory-math',
    record: (v) => `рекорд: ${v} помилок`,
  },
]

export const gamesOf = (subject: SubjectId) => (subject === 'math' ? MATH_GAMES : HISTORY_GAMES)
export const gamesCount = (subject: SubjectId) => gamesOf(subject).length
