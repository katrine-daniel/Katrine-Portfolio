import { useParams } from 'react-router'
import { asset } from '../lib/env'
import { art, software } from '../data/software'
import { Link, Magnetic, Stretch } from '../components/Shell'
import { Recording, Shots } from '../components/Media'
import { Diagram } from '../components/Diagram'
import NotFound from './NotFound'

export default function Project() {
  const { id } = useParams()
  const i = software.findIndex((p) => p.id === id)
  if (i < 0) return <NotFound />
  const p = software[i]
  const next = software[(i + 1) % software.length]
  const media = p.id === 'talentnest' ? 'peopleos' : p.id
  return (
    <article>
      <header className="relative overflow-hidden">
        <img src={asset(art(p.id))} alt="" className="absolute inset-y-0 right-0 h-full w-full object-cover opacity-45 md:w-[70%] md:opacity-90" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,#07080a,rgb(7_8_10/0.35)_45%,transparent)] md:bg-[linear-gradient(to_right,#07080a_32%,rgb(7_8_10/0.55)_55%,transparent_85%),linear-gradient(to_top,#07080a,transparent_55%)]" />
        <div className="gutter relative pb-12 pt-36 md:pt-[26svh]">
        <h1 className="wide display break-words">{p.title}</h1>
        {p.repoName && <p className="quiet mt-4 text-lg">{p.repoName}</p>}
        <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <p className="lede max-w-[44rem]">{p.description}</p>
          <div className="flex flex-wrap gap-3">
            {p.live && <Magnetic><a className="btn btn-solid" href={p.live}>Open live demo</a></Magnetic>}
            <a className="btn" href={p.repo}>View code</a>
          </div>
        </div>
        </div>
      </header>
      {p.video ? <Recording src={`media/software/${media}-demo.mp4`} poster={p.cover} label={`Play ${p.title} demo`} /> : <img src={asset(p.cover)} alt={p.shots[0].caption} className="mx-auto w-full max-w-6xl" />}
      <p className="gutter mt-4 text-sm text-steel">{p.video && 'Recorded from the live demo. '}{p.data}</p>

      <section className="gutter grid gap-12 py-24 md:grid-cols-2 md:gap-20">
        <div><h2 className="wide text-3xl">The problem</h2><p className="lede quiet mt-5">{p.problem}</p></div>
        <div className="md:mt-24"><h2 className="wide text-3xl">The answer</h2><p className="lede mt-5">{p.solution}</p></div>
      </section>

      {p.proof && (
        <dl className="gutter grid gap-8 border-y border-edge py-12 sm:grid-cols-3">
          {p.proof.map(([n, t]) => <div key={n} className="flex flex-col-reverse justify-end"><dt className="mt-3 max-w-[22rem] text-steel">{t}</dt><dd className="wide text-[clamp(2.3rem,4.4vw,4.2rem)] leading-none">{n}</dd></div>)}
        </dl>
      )}

      <section className="gutter py-24">
        <Stretch className="title mb-14">How it fits together</Stretch>
        <Diagram data={p.diagram} title={p.title} />
      </section>

      <section className="py-10"><div className="gutter"><Stretch className="title mb-10">On screen</Stretch></div><Shots shots={p.shots} /></section>

      <section className="gutter grid gap-16 py-24 lg:grid-cols-2 lg:gap-24">
        <div>
          <h2 className="wide text-3xl">What it does</h2>
          <dl className="mt-6">{p.features.map(([a, b]) => <div key={a} className="border-t border-edge py-5"><dt className="text-lg font-semibold">{a}</dt><dd className="mt-1 text-steel">{b}</dd></div>)}</dl>
        </div>
        <div>
          <h2 className="wide text-3xl">What was hard</h2>
          <dl className="mt-6">{p.challenges.map(([a, b]) => <div key={a} className="border-t border-edge py-5"><dt className="text-lg font-semibold">{a}</dt><dd className="mt-1 text-steel">{b}</dd></div>)}</dl>
        </div>
      </section>

      <section className="gutter grid gap-12 pb-24 md:grid-cols-2 md:gap-20">
        <div><h2 className="wide text-2xl">My part</h2><p className="mt-4 text-steel">{p.mine}</p></div>
        <div><h2 className="wide text-2xl">Built with</h2><p className="mt-4 text-steel">{p.stack.join(', ')}</p></div>
      </section>
      <NextUp to={`/software/${next.id}`} title={next.title} line={next.line} image={art(next.id)} />
    </article>
  )
}

export function NextUp({ to, title, line, image }: { to: string; title: string; line: string; image: string }) {
  return (
    <Link to={to} className="group relative block overflow-hidden border-t border-edge">
      <img src={asset(image)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25 transition-[opacity,scale] duration-1000 ease-blade group-hover:scale-105 group-hover:opacity-50" />
      <span className="absolute inset-0 bg-gradient-to-r from-void to-void/20" />
      <span className="gutter relative block py-24">
        <span className="text-steel">Next</span>
        <span className="stretch mt-2 block text-[clamp(2.6rem,7vw,7rem)] font-bold leading-[0.95] tracking-tight">{title}</span>
        <span className="mt-4 block max-w-[34rem]">{line}</span>
      </span>
    </Link>
  )
}
