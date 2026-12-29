import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { asset, useNarrow, useReduced } from '../lib/env'
import { software } from '../data/software'
import { Link, Magnetic, Stretch } from '../components/Shell'
import { HallStage } from '../components/HallStage'
import { Loader } from '../components/Loader'
import { Loop } from '../components/Media'
import { GameTheatre } from '../components/GameTheatre'
import { Skills } from '../components/Skills'
import { Timeline } from '../components/Timeline'
import { Contact } from '../components/Contact'

export default function Home() {
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  return (
    <>
      <Loader ready={ready} />
      <Opening onReady={onReady} />
      <Doors />
      <SoftwareReel />
      <GameTheatre />
      <Skills />
      <section className="gutter py-28">
        <Stretch className="title mb-14 max-w-[16ch]">Designer, developer, and still a student</Stretch>
        <Timeline />
        <Link to="/about" className="btn mt-12">More about me</Link>
      </section>
      <Contact />
    </>
  )
}

function Opening({ onReady }: { onReady: () => void }) {
  const words = useRef<HTMLDivElement>(null)
  const second = useRef<HTMLParagraphElement>(null)
  const reduced = useReduced()
  useEffect(() => {
    if (reduced) return
    const c = gsap.context(() => {
      const section = words.current!.closest('section')!
      const st = (start: string, end: string) => ({ trigger: section, start, end, scrub: 0.3 })
      // The two halves of the headline part like doors as the camera moves through.
      gsap.to('[data-up]', { yPercent: -90, fontStretch: '62%', ease: 'none', scrollTrigger: st('top top', '32% top') })
      gsap.to('[data-down]', { yPercent: 90, fontStretch: '62%', ease: 'none', scrollTrigger: st('top top', '32% top') })
      gsap.to('[data-rest]', { autoAlpha: 0, y: 30, ease: 'none', scrollTrigger: st('top top', '9% top') })
      gsap.to(words.current, { autoAlpha: 0, ease: 'none', scrollTrigger: st('10% top', '28% top') })
      gsap.fromTo(second.current, { autoAlpha: 0, fontStretch: '62%' }, { autoAlpha: 1, fontStretch: '118%', ease: 'none', scrollTrigger: st('36% top', '58% top') })
    })
    return () => c.revert()
  }, [reduced])
  return (
    <HallStage length={3} onReady={onReady}>
      <div ref={words} className="gutter absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-void via-void/40 to-transparent pb-[max(5svh,1.75rem)] md:justify-center md:bg-gradient-to-r md:from-void/80 md:via-void/20 md:pb-0 md:pt-10">
        <h1 className="wide text-[clamp(2.35rem,min(6.1vw,11.5svh),7.5rem)] uppercase leading-[0.9]">
          <span data-up className="block">I build <br />worlds. </span>
          <span data-down className="block">I engineer <br />systems.</span>
        </h1>
        <p data-rest className="lede mt-6 max-w-[34rem] md:mt-8">Software Engineer &amp; Game Developer creating interactive experiences, intelligent systems and digital worlds.</p>
        <div data-rest className="mt-6 grid grid-cols-2 items-center gap-x-3 gap-y-2 *:text-center md:mt-8 md:flex md:flex-wrap [&_.btn]:w-full [&_.btn]:px-3 md:[&_.btn]:px-5 [&>span]:w-full md:[&>span]:w-auto">
          <Magnetic><Link className="btn btn-solid" to="/software">Explore My Work</Link></Magnetic>
          <Magnetic><Link className="btn" to="/games">Explore Games</Link></Magnetic>
          <Link className="px-3 py-3" to="/about"><span className="stretch font-semibold">About Me</span></Link>
          <a className="px-3 py-3" href={asset('Katrine-Daniel-Resume.pdf')} download><span className="stretch font-semibold">Download Resume</span></a>
        </div>
      </div>
      {!reduced && <p ref={second} aria-hidden className="gutter pointer-events-none invisible absolute inset-x-0 bottom-[11svh] text-center text-[clamp(1.8rem,4.6vw,4.6rem)] font-bold leading-[1] tracking-tight">Two rooms ahead.</p>}
    </HallStage>
  )
}

/** The hall ends at two doors. The one you lean toward opens wider. */
function Doors() {
  const [lean, setLean] = useState<0 | 1 | null>(null)
  const narrow = useNarrow()
  const door = (i: 0 | 1) => ({ onPointerEnter: () => setLean(i), onPointerLeave: () => setLean(null), onFocus: () => setLean(i), onBlur: () => setLean(null), style: narrow ? undefined : { flexGrow: lean === null ? 1 : lean === i ? 1.9 : 0.7 } })
  return (
    <section aria-label="Choose a direction" className="flex min-h-svh flex-col gap-1 bg-void md:h-svh md:flex-row">
      <Link to="/software" {...door(0)} className="group relative min-h-[49svh] flex-1 overflow-hidden transition-[flex-grow] duration-[900ms] ease-blade">
        <SilentDemo active={lean !== 1} />
        <DoorText title="Software" line="Fraud detection, live stock, travel operations and more." />
      </Link>
      <Link to="/games" {...door(1)} className="group relative min-h-[49svh] flex-1 overflow-hidden transition-[flex-grow] duration-[900ms] ease-blade">
        <Loop id="forest-drive" active={lean !== 0} className="absolute inset-0 h-full w-full object-cover" />
        <DoorText title="Games" line="Racing, escaping and arcade remakes in Unreal and Unity." />
      </Link>
    </section>
  )
}

function DoorText({ title, line }: { title: string; line: string }) {
  return (
    <span className="gutter absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-void via-void/45 to-void/10 pb-10 md:pb-14">
      <span className="stretch block text-[clamp(2.8rem,6.6vw,7rem)] font-bold leading-[0.95]" style={{ fontStretch: undefined }}>{title}</span>
      <span className="mt-3 block max-w-[26rem] md:min-h-[3.3rem]">{line}</span>
    </span>
  )
}

function SilentDemo({ active }: { active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const still = useReduced()
  useEffect(() => {
    const v = ref.current
    if (!v || still) return
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting && active) { if (!v.src) v.src = asset('media/software/fraudshield-demo.mp4'); void v.play().catch(() => {}) } else v.pause() })
    o.observe(v)
    return () => o.disconnect()
  }, [active, still])
  return <video ref={ref} className="absolute inset-0 h-full w-full object-cover object-left-top opacity-90" poster={asset('media/software/fraudshield-live.webp')} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />
}

/** Scrolling down walks along the wall of projects. On touch screens it is a plain swipe. */
function SoftwareReel() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const narrow = useNarrow()
  const reduced = useReduced()
  const pinned = !narrow && !reduced
  useEffect(() => {
    if (!pinned) return
    const c = gsap.context(() => {
      const far = () => track.current!.scrollWidth - innerWidth
      const walk = gsap.to(track.current, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${far()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 } })
      gsap.utils.toArray<HTMLElement>('[data-frame]').forEach((f) => {
        gsap.fromTo(f.querySelector('img'), { xPercent: -1.6, scale: 1.04 }, { xPercent: 1.6, scale: 1.04, ease: 'none', scrollTrigger: { trigger: f, containerAnimation: walk, start: 'left right', end: 'right left', scrub: true } })
        gsap.fromTo(f.querySelector('[data-name]'), { fontStretch: '62%' }, { fontStretch: '125%', ease: 'none', scrollTrigger: { trigger: f, containerAnimation: walk, start: 'left 92%', end: 'left 25%', scrub: true } })
      })
    }, root)
    return () => c.revert()
  }, [pinned])
  return (
    <section ref={root} className={`overflow-hidden ${pinned ? 'flex h-svh items-center' : 'py-20'}`} aria-label="Selected software">
      <div ref={track} className={pinned ? 'gutter flex w-max items-center gap-[7vw]' : 'rail gutter'} tabIndex={pinned ? undefined : 0}>
        <div className={pinned ? 'w-[34vw]' : 'w-[78vw] max-w-md self-center'}>
          <h2 className="title font-bold tracking-tight" style={{ fontStretch: '112%' }}>Systems that explain themselves</h2>
          <p className="lede quiet mt-6">Seven projects with working code. Six of them have a live demo you can open now.</p>
          <Link to="/software" className="btn mt-8">All software</Link>
        </div>
        {software.slice(0, 5).map((p, i) => (
          <Link key={p.id} to={`/software/${p.id}`} data-frame className={`group block ${pinned ? (i % 2 ? 'w-[46vw] self-end' : 'w-[58vw]') : 'w-[82vw] max-w-lg'}`}>
            <span className="block overflow-hidden bg-graphite"><img src={asset(p.cover)} alt={`${p.title} interface`} loading="lazy" className="aspect-[16/9] w-full object-cover object-top" /></span>
            <span data-name className="mt-5 block text-[clamp(1.9rem,3.6vw,3.6rem)] font-bold leading-none tracking-tight" style={{ fontStretch: '110%' }}>{p.title}</span>
            <span className="mt-2 block max-w-[34rem] text-steel">{p.line}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
