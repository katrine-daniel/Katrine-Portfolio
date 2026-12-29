import { useState } from 'react'
import { timeline } from '../data/profile'

// The axis runs from January 2024 to December 2027.
const SPAN = 48
const now = () => { const d = new Date(); return (d.getFullYear() - 2024) * 12 + d.getMonth() + d.getDate() / 31 }

/** Roles drawn to scale, so overlaps are visible. Pick a bar to read about it. */
export function Timeline() {
  const [id, setId] = useState('praxis')
  const today = Math.min(SPAN, now())
  const list = [...timeline].sort((a, b) => a.start - b.start)
  const cur = timeline.find((t) => t.id === id)!
  const move = (d: number) => { const n = list[(list.findIndex((t) => t.id === id) + d + list.length) % list.length]; setId(n.id); document.getElementById(`t-${n.id}`)?.focus() }
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
      <div className="relative pb-8 pt-9">
        <div aria-hidden className="absolute inset-0 grid grid-cols-4">{[2024, 2025, 2026, 2027].map((y) => <span key={y} className="border-l border-edge pl-2 text-sm text-steel">{y}</span>)}</div>
        <div aria-hidden className="absolute bottom-6 top-7 w-px bg-blue" style={{ left: `${(today / SPAN) * 100}%` }}><span className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-void px-1 text-sm text-blue-soft">Now</span></div>
        <div role="tablist" aria-label="Career timeline" aria-orientation="vertical" className="relative" onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); move(1) } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); move(-1) } }}>
          {list.map((t) => {
            const on = t.id === id
            const end = t.end === null ? today : t.end + 1
            const left = (t.start / SPAN) * 100
            const flip = (end / SPAN) * 100 > 70
            return (
              <button key={t.id} id={`t-${t.id}`} role="tab" aria-selected={on} aria-controls="t-panel" tabIndex={on ? 0 : -1} onClick={() => setId(t.id)} className="group relative block h-12 w-full text-left">
                <span className={`absolute top-1/2 h-7 -translate-y-1/2 transition-colors duration-300 ${on ? 'bg-silver' : t.kind === 'study' ? 'border border-steel bg-void group-hover:bg-edge' : 'bg-edge group-hover:bg-[#59626f]'}`} style={{ left: `${left}%`, width: `max(8px, ${((end - t.start) / SPAN) * 100}%)` }} />
                <span className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap px-2 text-sm sm:text-base ${on ? 'font-semibold text-white' : 'text-steel group-hover:text-silver'}`} style={flip ? { right: `${100 - left}%` } : { left: `${Math.max(left + 2, (end / SPAN) * 100)}%` }}>
                  <span className={on ? 'bg-void/80' : ''}>{t.org.replace(' Pvt Ltd', '')}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div id="t-panel" role="tabpanel" aria-labelledby={`t-${id}`} className="min-h-72 self-center border-l-2 border-blue pl-6">
        <p className="quiet">{cur.dates}, {cur.place}</p>
        <h3 className="wide mt-2 text-3xl">{cur.role}</h3>
        <p className="mt-2 text-lg font-semibold">{cur.org}</p>
        <p className="mt-4 text-steel">{cur.text}</p>
      </div>
    </div>
  )
}
