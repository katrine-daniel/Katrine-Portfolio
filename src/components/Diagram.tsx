import { useState } from 'react'
import type { Diagram as Data } from '../data/software'
import { useNarrow } from '../lib/env'

const W = 178
const H = 74

/** Architecture as a live drawing. Pulses show which way data moves, and each part explains itself. */
export function Diagram({ data, title }: { data: Data; title: string }) {
  const narrow = useNarrow()
  const [picked, setPicked] = useState(data.nodes[0].id)
  // On narrow screens the drawing turns on its side so the text stays readable.
  const turn = narrow && data.cols > data.rows
  const cols = turn ? data.rows : data.cols
  const rows = turn ? data.cols : data.rows
  const gapX = turn ? 16 : 74
  const gapY = turn ? 46 : 52
  const w = cols * W + (cols - 1) * gapX + 8
  const h = rows * H + (rows - 1) * gapY + 8
  const spot = (n: { col: number; row: number }) => {
    const [c, r] = turn ? [n.row, n.col] : [n.col, n.row]
    return { x: 4 + c * (W + gapX), y: 4 + r * (H + gapY) }
  }
  const node = (id: string) => data.nodes.find((n) => n.id === id)!
  const current = node(picked)

  const route = (from: string, to: string) => {
    const a = spot(node(from))
    const b = spot(node(to))
    const ax = a.x + W / 2, ay = a.y + H / 2, bx = b.x + W / 2, by = b.y + H / 2
    const dx = bx - ax, dy = by - ay
    if (Math.abs(dx) < 1) return { d: `M${ax} ${ay + Math.sign(dy) * (H / 2)}V${by - Math.sign(dy) * (H / 2 + 5)}`, mx: ax, my: (ay + by) / 2 }
    // Leaves and arrives on the sides that face each other.
    const long = Math.abs(dx) > (W + gapX) * 1.5 && Math.abs(dy) < 1
    if (long) return { d: `M${ax} ${ay - H / 2}V${ay - H / 2 - gapY / 2}H${bx}V${by - H / 2 - 5}`, mx: (ax + bx) / 2, my: ay - H / 2 - gapY / 2 }
    if (turn && Math.abs(dy) > 1) { const s = Math.sign(dy), y0 = ay + (s * H) / 2, y1 = by - s * (H / 2 + 5), ym = y1 - s * 16; return { d: `M${ax} ${y0}V${ym}H${bx}V${y1}`, mx: (ax + bx) / 2, my: ym } }
    const s = Math.sign(dx), x0 = ax + (s * W) / 2, x1 = bx - s * (W / 2 + 5), xm = x1 - s * (gapX / 2 - 5)
    return { d: Math.abs(dy) < 1 ? `M${x0} ${ay}H${x1}` : `M${x0} ${ay}H${xm}V${by}H${x1}`, mx: Math.abs(dy) < 1 ? (x0 + x1) / 2 : xm, my: Math.abs(dy) < 1 ? ay : (ay + by) / 2 }
  }

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
      <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto w-full" style={{ maxWidth: w * 1.15 }} role="group" aria-label={`${title} architecture`}>
        <defs><marker id="tip" viewBox="0 0 6 6" refX="4" refY="3" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L6 3L0 6z" fill="#6b7684" /></marker></defs>
        {data.edges.map(([a, b, label], i) => {
          const { d, mx, my } = route(a, b)
          const on = a === picked || b === picked
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={on ? '#4c74ff' : '#4a525e'} strokeWidth={on ? 2 : 1.4} markerEnd="url(#tip)" />
              <path d={d} fill="none" stroke={on ? '#fff' : '#9db1ff'} strokeWidth="2.4" className="pulse" style={{ animationDelay: `${-i * 0.55}s` }} />
              {label && <text x={mx} y={my - 8} textAnchor="middle" fontSize="13" fill="#b4bcc8" stroke="#07080a" strokeWidth="5" paintOrder="stroke">{label}</text>}
            </g>
          )
        })}
        {data.nodes.map((n) => {
          const { x, y } = spot(n)
          const on = n.id === picked
          return (
            <g key={n.id} role="button" tabIndex={0} aria-pressed={on} aria-label={`${n.label}. ${n.note}`} data-hot className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[3]" onClick={() => setPicked(n.id)} onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(n.id)} onFocus={() => setPicked(n.id)}>
              <rect x={x} y={y} width={W} height={H} fill={on ? '#dfe3e8' : '#14171b'} stroke={on ? '#9db1ff' : '#3a414b'} style={{ transition: 'fill .3s' }} />
              <text x={x + 14} y={y + (n.sub ? 32 : 43)} fontSize="17" fontWeight="650" fill={on ? '#07080a' : '#dfe3e8'}>{n.label}</text>
              {n.sub && <text x={x + 14} y={y + 53} fontSize="13.5" fill={on ? '#3a414b' : '#98a1ae'}>{n.sub}</text>}
            </g>
          )
        })}
      </svg>
      <div aria-live="polite" className="min-h-32 border-l-2 border-blue pl-6">
        <h3 className="wide text-xl">{current.label}</h3>
        <p className="mt-3 text-steel">{current.note}</p>
      </div>
    </div>
  )
}
