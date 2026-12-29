import { lazy, Suspense } from 'react'

const Katex = lazy(() => import('./Katex'))

/** Звичайний текст; якщо в ньому є $формула$ — малює її через KaTeX */
export function MathText({ children }: { children: string }) {
  if (!children.includes('$')) return children
  return (
    <Suspense fallback={<span className="opacity-0">{children.replaceAll('$', '')}</span>}>
      <Katex text={children} />
    </Suspense>
  )
}
