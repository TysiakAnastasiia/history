import type { Figure as Fig } from '../lib/schema'

const SIZE = 220
const FONT = 13

type P = [number, number]

/** Рисунок до задачі: точки, відрізки, кути, кола. Масштаб підбирається під розмір */
export function Figure({ fig, className = '' }: { fig: Fig; className?: string }) {
  const raw = Object.values(fig.points).map((p) => p.at)
  const xs = raw.map((p) => p[0])
  const ys = raw.map((p) => p[1])
  for (const c of fig.circles) {
    const [x, y] = fig.points[c.center].at
    xs.push(x - c.r, x + c.r)
    ys.push(y - c.r, y + c.r)
  }
  const x0 = Math.min(...xs)
  const y0 = Math.min(...ys)
  const k = SIZE / Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0, 1e-6)
  const at = (name: string): P => {
    const [x, y] = fig.points[name].at
    return [(x - x0) * k, (y - y0) * k]
  }
  const w = (Math.max(...xs) - x0) * k
  const h = (Math.max(...ys) - y0) * k
  // Підписи відсуваємо від центра фігури назовні
  const all = Object.keys(fig.points).map(at)
  const cx = all.reduce((s, p) => s + p[0], 0) / all.length
  const cy = all.reduce((s, p) => s + p[1], 0) / all.length
  const unit = (x: number, y: number): P => {
    const l = Math.hypot(x, y) || 1
    return [x / l, y / l]
  }
  const pad = 30

  return (
    <svg
      viewBox={`${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`}
      className={`mx-auto block w-full max-w-72 ${className}`}
      role="img"
      aria-label="Рисунок до задачі"
      fontSize={FONT}
      fill="none"
      stroke="var(--fg)"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {fig.circles.map((c, i) => {
        const [x, y] = at(c.center)
        return <circle key={i} cx={x} cy={y} r={c.r * k} stroke="var(--muted)" />
      })}
      {fig.angles.map((a, i) => {
        const [x, y] = at(a.at)
        const p = at(a.from)
        const q = at(a.to)
        const u = unit(p[0] - x, p[1] - y)
        const v = unit(q[0] - x, q[1] - y)
        const mid = unit(u[0] + v[0], u[1] + v[1])
        const r = a.right ? 11 : 24
        const from: P = [x + u[0] * r, y + u[1] * r]
        const to: P = [x + v[0] * r, y + v[1] * r]
        const sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0
        return (
          <g key={i}>
            <path
              stroke="var(--accent)"
              d={
                a.right
                  ? `M${from}L${[x + (u[0] + v[0]) * r, y + (u[1] + v[1]) * r]}L${to}`
                  : `M${from}A${r} ${r} 0 0 ${sweep} ${to}`
              }
            />
            {a.label && (
              <Label x={x + mid[0] * (r + 15)} y={y + mid[1] * (r + 15)} color="var(--accent-text)">
                {a.label}
              </Label>
            )}
          </g>
        )
      })}
      {fig.segments.map((s, i) => {
        const p = at(s.from)
        const q = at(s.to)
        const m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
        let n = unit(q[1] - p[1], p[0] - q[0])
        if (n[0] * (m[0] - cx) + n[1] * (m[1] - cy) < 0) n = [-n[0], -n[1]]
        const color = s.accent ? 'var(--accent)' : 'var(--fg)'
        const gap = 11 + (s.label?.length ?? 0) * 2.6 * Math.abs(n[0])
        return (
          <g key={i}>
            <line
              x1={p[0]}
              y1={p[1]}
              x2={q[0]}
              y2={q[1]}
              stroke={color}
              strokeWidth={s.accent ? 2.4 : undefined}
              strokeDasharray={s.dashed ? '5 5' : undefined}
            />
            {s.label && (
              <Label x={m[0] + n[0] * gap} y={m[1] + n[1] * gap}>
                {s.label}
              </Label>
            )}
          </g>
        )
      })}
      {Object.entries(fig.points).map(([name, p]) => {
        const label = p.label ?? name
        if (!label) return null
        const [x, y] = at(name)
        const d = unit(x - cx, y - cy)
        return (
          <Label key={name} x={x + d[0] * 14} y={y + d[1] * 14} color="var(--muted)">
            {label}
          </Label>
        )
      })}
    </svg>
  )
}

function Label({
  x,
  y,
  color = 'var(--fg)',
  children,
}: {
  x: number
  y: number
  color?: string
  children: string
}) {
  return (
    <text
      x={x}
      y={y}
      fill={color}
      stroke="none"
      fontWeight="600"
      textAnchor="middle"
      dominantBaseline="central"
    >
      {children}
    </text>
  )
}
