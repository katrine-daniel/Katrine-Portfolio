import { Suspense, lazy, useMemo, useRef, useState } from 'react'
import { asset, hasWebGL, saveData, useNear, useReduced } from '../lib/env'
import { games } from '../data/games'
import { strike } from '../lib/sound'
import { Link } from './Shell'
import { SceneGuard } from './HallStage'
import { Loop } from './Media'

const Theatre = lazy(() => import('../three/Theatre'))
const still = (g: (typeof games)[number]) => (g.footage ? `media/games/${g.id}-poster.webp` : g.shots[0].src)

/** One screen, every game. Choosing another pulls it in through a liquid front. */
export function GameTheatre({ all = false }: { all?: boolean }) {
  const [index, setIndex] = useState(0)
  const box = useRef<HTMLElement>(null)
  const near = useNear(box, '400px', true)
  const seen = useNear(box)
  const calm = useReduced() || saveData()
  const g = games[index]
  const reels = useMemo(() => games.map((x) => ({ id: x.id, focus: x.focus, footage: x.footage, still: x.shots[0].src })), [])
  const flat = g.footage && !calm ? <Loop key={g.id} id={g.id} focus={g.focus} className="absolute inset-0 h-full w-full object-cover" /> : <img src={asset(still(g))} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: `${g.focus * 100}% 50%` }} />
  const choose = (i: number) => { if (i !== index) { strike(0.9 + i * 0.08); setIndex(i) } }
  return (
    <section ref={box} className="relative h-svh min-h-[40rem] overflow-hidden bg-graphite" aria-label="Games">
      <div className="absolute inset-0 [&_canvas]:!touch-pan-y">
        {near && (hasWebGL() && !calm ? <SceneGuard fallback={flat}><Suspense fallback={flat}><Theatre reels={reels} index={index} running={seen} /></Suspense></SceneGuard> : flat)}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#07080a_4%,rgb(7_8_10/0.55)_38%,transparent_70%)] md:bg-[linear-gradient(to_right,rgb(7_8_10/0.95),rgb(7_8_10/0.66)_40%,transparent_72%),linear-gradient(to_top,rgb(7_8_10/0.85),transparent_40%)]" />
      <div className="gutter pointer-events-none relative flex h-full flex-col justify-end pb-6 pt-24 md:pb-10">
        <div className="md:mb-auto md:mt-[13svh]" aria-live="polite">
          <h2 className="sr-only">Games</h2>
          <p className="text-steel">{g.engine}, {g.kind.toLowerCase()}</p>
          <h3 key={g.id} className="wide mt-3 text-[clamp(2.5rem,7.2vw,7.5rem)] leading-[0.9]">{g.title}</h3>
          <p className="lede mt-4 max-w-[30rem]">{g.line}</p>
          {!g.footage && <p className="mt-2 text-sm text-steel">Artwork shown. Engine footage to come.</p>}
          <div className="pointer-events-auto mt-6 flex w-fit flex-wrap gap-3">
            <Link to={`/games/${g.id}`} className="btn btn-solid">{g.playable ? 'Open and play' : 'Open the game'}</Link>
            {all && <Link to="/games" className="btn">See all games</Link>}
          </div>
        </div>
        <ul className="rail pointer-events-auto mt-7 gap-0 border-t border-silver/25" aria-label="Choose a game">
          {games.map((x, i) => (
            <li key={x.id} className="md:grow">
              <button onClick={() => choose(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && choose(i)} onFocus={() => choose(i)} aria-pressed={i === index} className="relative block w-full whitespace-nowrap py-4 pr-6 text-left md:pr-2">
                <span className={`absolute -top-px left-0 h-[3px] bg-silver transition-[width] duration-700 ease-blade ${i === index ? 'w-full' : 'w-0'}`} />
                <span className={`font-semibold transition-colors ${i === index ? 'text-white' : 'text-steel'}`} style={{ fontStretch: '80%' }}>{x.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
