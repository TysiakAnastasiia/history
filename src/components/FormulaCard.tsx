import type { FormulaCard as Data } from '../lib/schema'
import { Figure } from './Figure'
import { MathText } from './MathText'

/** Картка: формула → коли застосовувати → лайфхак → приклад */
export function FormulaCard({ card }: { card: Data }) {
  return (
    <article className="border-line bg-glass rounded-2xl border p-4">
      <h2 className="text-lg font-semibold">{card.title}</h2>
      <div className="formula my-3 overflow-x-auto py-1 text-center text-xl">
        {/* кілька формул через кому — окремі шматки: на телефоні переносяться цілими */}
        <MathText>{card.formula.replaceAll(',\\quad ', ',$ $')}</MathText>
      </div>
      {card.figure && <Figure fig={card.figure} className="mb-3" />}
      <p className="leading-relaxed">
        <span className="text-muted text-sm font-semibold">Коли: </span>
        <MathText>{card.when}</MathText>
      </p>
      {card.hack && (
        <div className="bg-accent/15 border-accent mt-3 rounded-2xl border-l-4 p-3 leading-relaxed">
          <div className="text-sm font-semibold">Лайфхак</div>
          <MathText>{card.hack}</MathText>
        </div>
      )}
      {card.example && (
        <p className="mt-3 leading-relaxed">
          <span className="text-muted text-sm font-semibold">Приклад: </span>
          <MathText>{card.example}</MathText>
        </p>
      )}
    </article>
  )
}
