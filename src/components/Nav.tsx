import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import gsap from 'gsap'
import { Link, holdScroll, scrollToY } from './Shell'
import { toggleSound, useSound } from '../lib/sound'
import { isReduced } from '../lib/env'
import { profile } from '../data/profile'

export const rooms = [
  ['/', 'Home'], ['/software', 'Software'], ['/games', 'Games'], ['/blender', '3D & Blender'],
  ['/skills', 'Skills'], ['/experience', 'Experience'], ['/about', 'About'], ['/contact', 'Contact'],
] as const

const inRoom = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(to + '/'))

export function Nav() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const sound = useSound()
  const panel = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const here = rooms.find(([to]) => inRoom(pathname, to))

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    holdScroll(open)
    document.getElementById('main')?.toggleAttribute('inert', open)
    if (!open) return
    const items = panel.current!.querySelectorAll('[data-slab]')
    if (!isReduced()) gsap.fromTo(items, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power4.inOut', stagger: 0.035 })
    panel.current!.querySelector('a')?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open])

  return (
    <>
      <a href="#main" className="no-print fixed left-4 top-4 z-[100] -translate-y-24 bg-silver px-4 py-2 text-void focus:translate-y-0">Skip to content</a>
      <header className="no-print gutter pointer-events-none fixed inset-x-0 top-0 z-[70] flex items-center justify-between bg-gradient-to-b from-void via-void/90 via-60% to-transparent pb-6 pt-4 *:pointer-events-auto">
        <Link to="/" className="py-2" aria-label="Katrine, home"><span className="stretch text-lg font-bold tracking-tight">KATRINE</span></Link>
        <div className="flex items-center gap-5">
          <button className="hidden min-h-11 text-sm text-steel hover:text-silver sm:block" aria-pressed={sound} onClick={toggleSound}>{sound ? 'Sound on' : 'Sound off'}</button>
          <button ref={button} className="flex min-h-11 items-center gap-3 text-sm font-semibold" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            <span>{open ? 'Close' : here?.[1] === 'Home' || !here ? 'Menu' : here[1]}</span>
            <span aria-hidden className="flex h-5 items-center gap-[3px]">{[0, 1, 2, 3].map((i) => <i key={i} className="w-[3px] bg-silver transition-[height] duration-500 ease-blade" style={{ height: open ? 20 : [20, 11, 15, 7][i] }} />)}</span>
          </button>
        </div>
      </header>
      <div id="menu" ref={panel} hidden={!open} className="fixed inset-0 z-[60] overflow-y-auto bg-void" data-lenis-prevent>
        <nav aria-label="Main" className="gutter flex min-h-full flex-col justify-center gap-1 py-24">
          {rooms.map(([to, label]) => (
            <Link key={to} to={to} onClick={() => inRoom(pathname, to) && setOpen(false)} aria-current={inRoom(pathname, to) ? 'page' : undefined} className="group relative block w-fit py-[0.35vh]">
              <span data-slab className={`stretch block origin-left text-[clamp(2.1rem,8.2vh,5.5rem)] font-bold leading-none ${inRoom(pathname, to) ? 'text-white' : 'text-steel'}`} aria-current={inRoom(pathname, to) ? 'page' : undefined}>{label}</span>
            </Link>
          ))}
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-steel">
            <Link className="py-2 hover:text-white" to="/resume">Resume</Link>
            <a className="py-2 hover:text-white" href={profile.github}>GitHub</a>
            <a className="py-2 hover:text-white" href={profile.linkedin}>LinkedIn</a>
            <a className="py-2 hover:text-white" href={`mailto:${profile.email}`}>Email</a>
            <button className="py-2 hover:text-white sm:hidden" aria-pressed={sound} onClick={toggleSound}>{sound ? 'Sound on' : 'Sound off'}</button>
          </div>
        </nav>
      </div>
      <Progress />
    </>
  )
}

/** Scroll position as a rising blade. Click it to return to the top. */
function Progress() {
  const bar = useRef<HTMLSpanElement>(null)
  const [deep, setDeep] = useState(false)
  useEffect(() => {
    const f = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      if (bar.current) bar.current.style.transform = `scaleY(${max > 0 ? scrollY / max : 0})`
      setDeep(scrollY > innerHeight)
    }
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  return (
    <button onClick={() => scrollToY(0)} aria-label="Back to top" tabIndex={deep ? 0 : -1} aria-hidden={!deep}
      className={`no-print fixed bottom-5 right-[clamp(0.5rem,1.4vw,1.5rem)] z-50 flex h-28 w-8 items-end justify-center transition-opacity duration-500 ${deep ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
      <span className="relative block h-full w-[3px] bg-edge"><span ref={bar} className="absolute inset-0 origin-top bg-blue" /></span>
    </button>
  )
}
