import { useState } from 'react'
import { asset } from '../lib/env'
import { awaiting, games, type Game } from '../data/games'
import { Link, Stretch } from '../components/Shell'
import { Loop } from '../components/Media'
import { GameTheatre } from '../components/GameTheatre'
import { Contact } from '../components/Contact'

export default function Games() {
  return (
    <>
      <section className="relative pb-24 pt-24 md:pt-28">
        <div aria-hidden className="absolute inset-x-0 top-0 h-[70svh] overflow-hidden"><img src={asset('media/stills/door-games.webp')} alt="" className="h-full w-full object-cover object-[50%_30%] opacity-40" /><div className="absolute inset-0 bg-gradient-to-t from-void to-void/20" /></div>
        <div className="gutter relative">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <Stretch as="h1" className="title">Pick a game</Stretch>
          <p className="max-w-[30rem]">Learning projects, shown as they are. The covers are 3D artwork. <span className="hidden [@media(hover:hover)]:inline">Point at one to see the real footage.</span><span className="[@media(hover:hover)]:hidden">Open one to see the real footage.</span></p>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-7 md:gap-x-5 lg:grid-cols-4">{games.map((g) => <Card key={g.id} g={g} />)}</ul>
        {awaiting.map((a) => <p key={a.title} className="mt-10 border border-dashed border-steel/60 px-6 py-4 text-steel"><strong className="text-silver">{a.title}. </strong>{a.note}</p>)}
        </div>
      </section>
      <GameTheatre />
      <Contact />
    </>
  )
}

function Card({ g }: { g: Game }) {
  const [on, setOn] = useState(false)
  return (
    <li>
      <Link to={`/games/${g.id}`} className="group block" onPointerOver={() => setOn(true)} onPointerLeave={() => setOn(false)} onFocus={() => setOn(true)} onBlur={() => setOn(false)}>
        <span className="relative block aspect-[4/3] overflow-hidden bg-graphite">
          <img src={asset(`media/stills/game-${g.id}.webp`)} alt="" className="h-full w-full object-cover transition-transform duration-1000 ease-blade group-hover:scale-[1.04]" />
          {/* The cover is artwork. Pointing at it shows the real recording. */}
          {g.footage && on && <span className="absolute inset-0 animate-[reveal_0.5s_ease-out]"><Loop id={g.id} focus={g.focus} className="h-full w-full object-cover" /></span>}
        </span>
        <span className="stretch mt-3 block text-lg font-bold leading-tight md:text-xl">{g.title}</span>
        <span className="mt-1 block text-sm text-steel">{g.engine}. {g.footage ? g.status : 'Footage to come'}.</span>
      </Link>
    </li>
  )
}
