import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type AnchorHTMLAttributes, type ReactNode } from 'react'
import { useLocation, useNavigate, useNavigationType, useHref } from 'react-router'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { isReduced, useFinePointer, useReduced } from '../lib/env'
import { strike } from '../lib/sound'

gsap.registerPlugin(ScrollTrigger)

const Go = createContext<(to: string) => void>(() => {})
let lenis: Lenis | null = null
export const holdScroll = (hold: boolean) => (hold ? lenis?.stop() : lenis?.start())
export const scrollToY = (y: number) => (lenis ? lenis.scrollTo(y, { duration: 1.4 }) : window.scrollTo({ top: y }))

/** Smooth scrolling and the blade transition between rooms. */
export function Shell({ children }: { children: ReactNode }) {
  const blades = useRef<HTMLDivElement>(null)
  const covered = useRef(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const type = useNavigationType()
  const reduced = useReduced()

  useEffect(() => {
    if (reduced) return
    lenis = new Lenis({ lerp: 0.12 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis?.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null }
  }, [reduced])

  const go = useCallback((to: string) => {
    const target = to.split('#')[0]
    if (target === location.pathname.replace(import.meta.env.BASE_URL.slice(0, -1), '')) return scrollToY(0)
    if (isReduced() || covered.current) return void navigate(to)
    covered.current = true
    strike(0.6)
    const el = blades.current!
    gsap.killTweensOf(el.children)
    gsap.set(el, { visibility: 'visible' })
    gsap.fromTo(el.children, { scaleY: 0, transformOrigin: (i: number) => (i % 2 ? '50% 0%' : '50% 100%') }, { scaleY: 1, duration: 0.5, ease: 'power4.inOut', stagger: { each: 0.035, from: 'center' }, onComplete: () => void navigate(to) })
  }, [navigate])

  const first = useRef(true)
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return }
    if (type !== 'POP') { lenis?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0) }
    document.getElementById('main')?.focus({ preventScroll: true })
    const el = blades.current!
    if (!covered.current) return
    const t = gsap.to(el.children, { scaleY: 0, transformOrigin: (i: number) => (i % 2 ? '50% 100%' : '50% 0%'), duration: 0.65, delay: 0.12, ease: 'power4.inOut', stagger: { each: 0.035, from: 'center' }, onComplete: () => { covered.current = false; gsap.set(el, { visibility: 'hidden' }); ScrollTrigger.refresh() } })
    return () => { t.progress(1) }
  }, [pathname, type])

  return (
    <Go value={go}>
      {children}
      <div ref={blades} className="blades" aria-hidden>{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
      <Cursor />
    </Go>
  )
}

/** Internal link that plays the transition but stays a real link for new tabs and crawlers. */
export function Link({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const go = useContext(Go)
  const href = useHref(to)
  return (
    <a {...rest} href={href} onPointerEnter={(e) => { strike(1.4); rest.onPointerEnter?.(e) }} onClick={(e) => {
      onClick?.(e)
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
      e.preventDefault()
      go(to)
    }} />
  )
}

function Cursor() {
  const fine = useFinePointer()
  const reduced = useReduced()
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const active = fine && !reduced
  useEffect(() => {
    if (!active) return
    document.documentElement.classList.add('has-cursor')
    const x = gsap.quickTo(ref.current, 'x', { duration: 0.18, ease: 'power3' })
    const y = gsap.quickTo(ref.current, 'y', { duration: 0.18, ease: 'power3' })
    const move = (e: PointerEvent) => { x(e.clientX); y(e.clientY); setOn(!!(e.target as Element).closest?.('a, button, [data-hot]')) }
    window.addEventListener('pointermove', move)
    return () => { window.removeEventListener('pointermove', move); document.documentElement.classList.remove('has-cursor') }
  }, [active])
  return active ? <div ref={ref} className="cursor" data-on={on} aria-hidden><b /></div> : null
}

/** Pulls its child toward the pointer. Used for primary actions only. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const fine = useFinePointer()
  const reduced = useReduced()
  return (
    <span ref={ref} className="inline-block" onPointerMove={(e) => {
      if (!fine || reduced) return
      const r = ref.current!.getBoundingClientRect()
      gsap.to(ref.current, { x: (e.clientX - r.left - r.width / 2) * 0.28, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4, ease: 'power3' })
    }} onPointerLeave={() => gsap.to(ref.current, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' })}>{children}</span>
  )
}

/** Heading that widens from condensed to extended as it crosses the screen. */
export function Stretch({ as: Tag = 'h2', className = '', children }: { as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const reduced = useReduced()
  useEffect(() => {
    if (reduced || !ref.current) return
    // The box keeps its height, so widening never moves the page.
    const t = gsap.fromTo(ref.current, { fontStretch: '62%' }, { fontStretch: '112%', ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 98%', end: 'top 35%', scrub: 0.4 } })
    return () => { t.scrollTrigger?.kill(); t.kill() }
  }, [reduced])
  return <Tag ref={ref} className={`font-bold tracking-tight ${className}`} style={{ fontStretch: '112%' }}>{children}</Tag>
}
