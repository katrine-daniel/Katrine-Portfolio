import { useState } from 'react'
import { asset } from '../lib/env'
import { more, software } from '../data/software'
import { Link, Stretch } from '../components/Shell'
import { Contact } from '../components/Contact'

export default function Software() {
  const [index, setIndex] = useState(0)
  return (
    <>
      <section className="gutter pb-10 pt-36 md:pt-44">
        <h1 className="wide display">Software</h1>
        <p className="lede mt-7 max-w-[44rem]">Full systems, from database to interface, with the code open and the limits written down. All demo data is fictional.</p>
      </section>
      <section className="gutter grid pb-28 lg:grid-cols-[minmax(0,1fr)_46%] lg:gap-14" aria-label="Projects">
        <ul>
          {software.map((p, i) => (
            <li key={p.id} className="border-t border-edge last:border-b">
              <Link to={`/software/${p.id}`} onPointerOver={() => setIndex(i)} onFocus={() => setIndex(i)} className="group block py-7">
                <img src={asset(p.cover)} alt="" loading="lazy" className="mb-5 aspect-video w-full object-cover object-top lg:hidden" />
                <span className="stretch block text-[clamp(2rem,4vw,3.9rem)] font-bold leading-none tracking-tight">{p.title}</span>
                <span className="mt-3 block max-w-[36rem] text-steel">{p.line}</span>
                <span className="mt-2 block text-sm text-steel">{p.stack.slice(0, 5).join(', ')}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div aria-hidden className="hidden lg:block">
          <div className="sticky top-[20svh] aspect-[16/10] overflow-hidden bg-graphite">
            {software.map((p, i) => <img key={p.id} src={asset(p.cover)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-left-top transition-[clip-path,scale] duration-[800ms] ease-blade" style={{ clipPath: i <= index ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)', scale: i === index ? '1' : '1.08' }} />)}
          </div>
        </div>
      </section>
      <section className="gutter pb-28">
        <Stretch className="title">Also on GitHub</Stretch>
        <ul className="mt-10 grid gap-10 md:grid-cols-2">
          {more.map((m) => (
            <li key={m.title} className="border-l-2 border-edge pl-6">
              <h3 className="wide text-2xl">{m.title}</h3>
              <p className="mt-3 max-w-[36rem] text-steel">{m.note}</p>
              <p className="mt-3 flex gap-6"><a className="py-2" href={m.repo}><span className="stretch text-blue-soft">Code</span></a>{m.live && <a className="py-2" href={m.live}><span className="stretch text-blue-soft">Live site</span></a>}</p>
            </li>
          ))}
        </ul>
      </section>
      <Contact />
    </>
  )
}
