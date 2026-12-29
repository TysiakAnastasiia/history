import katex from 'katex'
import 'katex/dist/katex.min.css'

/** Текст із формулами між $…$. Вантажиться окремо: KaTeX потрібен лише точним наукам */
export default function Katex({ text }: { text: string }) {
  return text.split('$').map((part, k) =>
    k % 2 === 0 ? (
      part
    ) : (
      <span
        key={k}
        // вхід — лише власний контент із репозиторію; trust у KaTeX вимкнено
        dangerouslySetInnerHTML={{ __html: katex.renderToString(part, { throwOnError: false }) }}
      />
    ),
  )
}
