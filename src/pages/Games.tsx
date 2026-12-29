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
      <GameTheatre as="h1" />
      <section className="gutter py-28">
        <Stretch className="title max-w-[18ch]">Prototypes, remakes and places to walk through</Stretch>
        <p className="lede quiet mt-6 max-w-[42rem]">These are learning projects, shown as they are. The footage comes straight from the engine or editor.</p>
        {(['Unreal Engine', 'Unity'] as const).map((e) => (
          <div key={e} className="mt-20">
            <h2 className="wide mb-8 text-3xl">{e}</h2>
            <ul className="grid gap-x-8 gap-y-14 md:grid-cols-6">
              {games.filter((g) => g.engine === e).map((g, i) => <Card key={g.id} g={g} wide={i % 4 === 0 || i % 4 === 3} />)}
              {e === 'Unreal Engine' && awaiting.map((a) => (
                <li key={a.title} className="md:col-span-2">
                  <div className="grid aspect-video place-items-center border border-dashed border-steel/60 p-6 text-center text-steel">Footage to come</div>
                  <h3 className="mt-4 text-2xl font-bold">{a.title}</h3>
                  <p className="mt-1 text-steel">{a.note}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <Contact />
    </>
  )
}

function Card({ g, wide }: { g: Game; wide: boolean }) {
  const [on, setOn] = useState(false)
  return (
    <li className={wide ? 'md:col-span-4' : 'md:col-span-2'}>
      <Link to={`/games/${g.id}`} className="group block" onPointerOver={() => setOn(true)} onPointerLeave={() => setOn(false)} onFocus={() => setOn(true)} onBlur={() => setOn(false)}>
        <span className={`relative block overflow-hidden bg-graphite ${wide ? 'aspect-video md:aspect-[2.2/1]' : 'aspect-video md:aspect-[1.05/1]'}`}>
          {g.footage ? <Loop id={g.id} active={on} focus={g.focus} className="h-full w-full object-cover transition-transform duration-1000 ease-blade group-hover:scale-[1.04]" /> : <img src={asset(g.shots[0].src)} alt="" loading="lazy" className="h-full w-full object-cover" />}
        </span>
        <span className="stretch mt-4 block text-2xl font-bold">{g.title}</span>
        <span className="mt-1 block text-steel">{g.kind}. {g.status}.</span>
      </Link>
    </li>
  )
}
