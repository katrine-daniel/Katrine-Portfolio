import { Suspense, lazy } from 'react'
import { useParams } from 'react-router'
import { asset } from '../lib/env'
import { games } from '../data/games'
import { Link, Stretch } from '../components/Shell'
import { Loop, Recording, Shots } from '../components/Media'
import { NextUp } from './Project'
import NotFound from './NotFound'

const Flappy = lazy(() => import('../play/Flappy').then((m) => ({ default: m.Flappy })))

export default function GamePage() {
  const { id } = useParams()
  const i = games.findIndex((g) => g.id === id)
  if (i < 0) return <NotFound />
  const g = games[i]
  const next = games[(i + 1) % games.length]
  return (
    <article>
      <header className="relative flex min-h-svh flex-col justify-end overflow-hidden">
        {g.footage ? <Loop id={g.id} focus={g.focus} className="absolute inset-0 h-full w-full object-cover" /> : <img src={asset(g.shots[0].src)} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,#07080a,rgb(7_8_10/0.55)_45%,rgb(7_8_10/0.25))]" />
        <div className="gutter relative pb-12 pt-40">
          <p className="text-lg">{g.engine}, {g.kind.toLowerCase()}</p>
          <h1 className="wide display mt-3">{g.title}</h1>
          <p className="lede mt-5 max-w-[36rem]">{g.line}</p>
          {g.playable && <a href="#play" className="btn btn-solid mt-7">Play in your browser</a>}
        </div>
      </header>

      <section className="gutter grid gap-10 py-24 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-24">
        <p className="text-[clamp(1.35rem,2.3vw,2.1rem)] leading-snug">{g.about}</p>
        <dl className="space-y-5">
          <div><dt className="quiet text-sm">Status</dt><dd className="font-semibold">{g.status}</dd></div>
          <div><dt className="quiet text-sm">Engine and tools</dt><dd className="font-semibold">{g.tools.join(', ')}</dd></div>
          {g.controls && <div><dt className="quiet text-sm">Controls</dt>{g.controls.map(([k, v]) => <dd key={k} className="font-semibold">{k}: <span className="font-normal text-steel">{v.toLowerCase()}</span></dd>)}</div>}
        </dl>
      </section>

      {g.footage && (
        <section aria-label="Footage">
          <Recording src={`media/games/${g.id}-full.mp4`} poster={`media/games/${g.id}-poster.webp`} label={g.id === 'dungeon-escape' ? 'Play editor recording' : g.kind === 'Environment' ? 'Play fly-through' : 'Play full gameplay'} />
          <p className="gutter mt-4 text-sm text-steel">{g.footageNote}</p>
        </section>
      )}
      {g.missing && <div className="gutter mt-12"><p className="border border-dashed border-steel/60 p-6 text-steel"><strong className="text-silver">Footage to come. </strong>{g.missing}</p></div>}

      {g.playable && (
        <section id="play" className="mt-24 bg-graphite py-20">
          <div className="gutter grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Stretch className="title">Try the jump</Stretch>
              <p className="lede quiet mt-6 max-w-[34rem]">This is a small browser version written for this site, not the Unreal build. It follows the same three rules: fall faster than you rise, reuse the pipes, and forgive a near miss.</p>
            </div>
            <Suspense fallback={<div className="mx-auto aspect-[5/8] w-full max-w-[26rem] bg-slab" />}><Flappy /></Suspense>
          </div>
        </section>
      )}

      <section className="gutter py-24">
        <Stretch className="title mb-12">How it plays</Stretch>
        <dl className="grid gap-x-16 md:grid-cols-2">{g.mechanics.map(([a, b]) => <div key={a} className="border-t border-edge py-7"><dt className="wide text-2xl">{a}</dt><dd className="mt-3 max-w-[34rem] text-steel">{b}</dd></div>)}</dl>
      </section>

      <section className="pb-24"><div className="gutter"><Stretch className="title mb-10">Stills</Stretch></div><Shots shots={g.shots} /></section>

      <section className="gutter grid gap-14 pb-24 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-24">
        <div><h2 className="wide text-3xl">My part</h2><p className="mt-5 text-steel">{g.contribution}</p>{g.credit && <p className="mt-5 text-sm text-steel">{g.credit}</p>}
          {g.id === 'forest' && <Link to="/games/forest-car" className="mt-5 block py-2"><span className="stretch text-blue-soft">Drive through it</span></Link>}
          {g.id === 'forest-car' && <Link to="/games/forest" className="mt-5 block py-2"><span className="stretch text-blue-soft">See the forest</span></Link>}
        </div>
        <div><h2 className="wide text-3xl">Under the hood</h2><dl className="mt-6">{g.technical.map(([a, b]) => <div key={a} className="border-t border-edge py-5"><dt className="text-lg font-semibold">{a}</dt><dd className="mt-1 text-steel">{b}</dd></div>)}</dl></div>
      </section>
      <NextUp to={`/games/${next.id}`} title={next.title} line={next.line} image={next.footage ? `media/games/${next.id}-poster.webp` : next.shots[0].src} />
    </article>
  )
}
