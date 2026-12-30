import { Suspense, lazy, useRef, useState } from 'react'
import { skills, targets } from '../data/skills'
import { hasWebGL, useNear, useReduced } from '../lib/env'
import { strike } from '../lib/sound'
import { Link, Stretch } from './Shell'
import { SceneGuard } from './HallStage'

const Constellation = lazy(() => import('../three/Constellation'))

export function Skills({ as = 'h2' }: { as?: 'h1' | 'h2' }) {
  const [active, setActive] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const labels = useRef(new Map<string, HTMLElement>())
  const drag = useRef({ x: 0, y: 0, held: false })
  const spots = useRef({ at: new Map<string, { x: number; y: number }>(), hot: null as string | null })
  const travel = useRef(0)
  const near = useNear(box, '500px', true)
  const seen = useNear(box)
  const still = useReduced()
  const scene = hasWebGL() && !failed
  const skill = skills.find((s) => s.id === active)
  const target = targets.find((t) => t.id === active)
  const linked = skill ? targets.filter((t) => skill.used.includes(t.id)) : []
  const pick = (id: string) => { strike(1.8); setActive((a) => (a === id ? null : id)) }
  /** The marker closest to the pointer. Where markers overlap, the one already picked goes last, so another click reaches the next. */
  const closest = (e: { clientX: number; clientY: number }, reach: number) => {
    const r = box.current!.getBoundingClientRect()
    const hits = [...spots.current.at].map(([id, p]) => ({ id, far: Math.hypot(p.x - e.clientX + r.left, p.y - e.clientY + r.top) })).filter((h) => h.far < reach).sort((a, b) => a.far - b.far)
    const next = hits.find((h) => h.id !== active)
    return hits[0]?.id === active && next && next.far < 18 ? next.id : hits[0]?.id
  }

  return (
    <section className="relative overflow-hidden py-16" aria-labelledby="skills-title">
      <div className="gutter relative z-10 lg:pointer-events-none lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-[31rem] lg:flex-col lg:justify-center lg:*:pointer-events-auto">
        <div id="skills-title"><Stretch as={as} className="title">Every line is a project I built</Stretch></div>
        <div className="mt-6 min-h-52" aria-live="polite">
          {skill ? (
            <>
              <h3 className="wide text-2xl">{skill.id}</h3>
              <p className="mt-2 text-steel">{skill.note}</p>
              <ul className="mt-3 flex flex-wrap gap-x-5">{linked.map((t) => <li key={t.id}><Link to={t.to} className="block py-1.5"><span className="stretch text-blue-soft">{t.title}</span></Link></li>)}</ul>
            </>
          ) : target ? (
            <>
              <h3 className="wide text-2xl">{target.title}</h3>
              <p className="mt-2 text-steel">Built with {skills.filter((s) => s.used.includes(target.id)).map((s) => s.id).join(', ')}.</p>
              <Link to={target.to} className="btn mt-5">Open project</Link>
            </>
          ) : <p className="lede quiet">{scene ? 'Pick a technology to see where I used it. Drag to turn the constellation.' : 'Pick a technology to see where I used it.'}</p>}
        </div>
      </div>
      {scene ? (
        <div ref={box} data-hot className="relative h-[27rem] sm:h-[calc(100svh-10rem)] sm:min-h-[34rem] touch-pan-y select-none overflow-hidden lg:ml-[24rem]"
          onPointerDown={(e) => { if (!(e.target as Element).closest('button')) { drag.current.held = true; travel.current = 0; e.currentTarget.setPointerCapture(e.pointerId) } }}
          onPointerMove={(e) => {
            const free = !drag.current.held && !(e.target as Element).closest('button')
            spots.current.hot = free && e.pointerType === 'mouse' ? closest(e, 30) ?? null : null
            e.currentTarget.style.cursor = spots.current.hot ? 'pointer' : ''
            if (drag.current.held) { travel.current += Math.abs(e.movementX) + Math.abs(e.movementY); drag.current.x += e.movementX; drag.current.y += e.pointerType === 'mouse' ? e.movementY : 0 } }}
          onPointerLeave={() => { spots.current.hot = null }}
          onPointerUp={(e) => {
            const id = drag.current.held && travel.current < 8 ? closest(e, 34) : undefined
            drag.current.held = false
            if (id) pick(id)
          }} onPointerCancel={() => { drag.current.held = false }}>
          {near && <SceneGuard fallback={null} onFail={() => setFailed(true)}><Suspense fallback={null}><Constellation active={active} labels={labels} drag={drag} spots={spots} still={still} running={seen} /></Suspense></SceneGuard>}
          {[...skills.map((s) => ({ id: s.id, text: s.id, skill: true })), ...targets.map((t) => ({ id: t.id, text: t.title, skill: false }))].map((n) => (
            <button key={n.id} ref={(el) => { if (el) labels.current.set(n.id, el); else labels.current.delete(n.id) }} aria-pressed={active === n.id} onClick={(e) => pick((active === n.id && e.detail && closest(e, 12)) || n.id)}
              className={`absolute left-0 top-0 whitespace-nowrap px-2 py-[3px] leading-tight hover:text-white aria-pressed:text-white ${n.skill ? 'text-[0.95rem] font-semibold text-silver' : 'text-[0.8rem] text-blue-soft'}`}>{n.text}</button>
          ))}
        </div>
      ) : (
        <div ref={box} className="gutter mt-10 grid gap-8 sm:grid-cols-3 lg:ml-[31rem] lg:min-h-[60vh] lg:content-center">
          {(['Interface', 'Systems', 'Worlds'] as const).map((g) => <div key={g}><h3 className="quiet">{g}</h3><ul className="mt-2">{skills.filter((s) => s.group === g).map((s) => <li key={s.id}><button className="py-2 text-left" aria-pressed={active === s.id} onClick={() => pick(s.id)}><span className="stretch text-xl font-semibold" aria-pressed={active === s.id}>{s.id}</span></button></li>)}</ul></div>)}
        </div>
      )}
    </section>
  )
}
