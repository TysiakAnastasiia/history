import { use, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { BackBar, LinkButton, Screen } from '../components/ui'
import { BY_ID, loadTopics, subjectOf, topicOf } from '../content'
import { useProfile } from '../lib/profile'
import { shuffle } from '../lib/util'

/** Робота над помилками з усіх тем предмета: правильна відповідь прибирає питання зі списку */
export function Mistakes() {
  const { profile } = useProfile()
  // лише поточний предмет і лише теми, де є помилки
  const mine = profile.mistakes.filter(
    (id) => topicOf(id) > 0 && subjectOf(topicOf(id)).id === profile.subject,
  )
  use(loadTopics(mine.map(topicOf)))
  // Набір фіксується на старті, щоб не змінювався після кожної відповіді
  const [questions] = useState(() => shuffle(mine.map((id) => BY_ID[id]).filter(Boolean)))
  return (
    <Screen>
      <BackBar>Робота над помилками</BackBar>
      <Quiz
        questions={questions}
        game="mistakes"
        finish={() => (
          <LinkButton to="/" variant="primary">
            На головну
          </LinkButton>
        )}
      />
    </Screen>
  )
}
