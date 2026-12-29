import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { holdScroll } from './Shell'
import { isReduced } from '../lib/env'

let played = false

/** The wordmark opens while the hall is built. It ends as soon as the scene is ready, can be skipped, and plays once per visit. */
export function Loader({ ready }: { ready: boolean }) {
  const [gone, setGone] = useState(played || isReduced())
  const root = useRef<HTMLDivElement>(null)
  const leaving = useRef(false)
  const [min, setMin] = useState(false)

  const leave = useCallback(() => {
    if (leaving.current) return
    leaving.current = played = true
    holdScroll(false)
    gsap.timeline({ onComplete: () => setGone(true) })
      .to(root.current!.querySelectorAll('[data-l]'), { yPercent: (i) => (i % 2 ? 110 : -110), duration: 0.35, ease: 'power3.in', stagger: 0.02 })
      .to(root.current!.querySelectorAll('[data-b]'), { scaleY: 0, duration: 0.55, ease: 'power4.inOut', stagger: { each: 0.03, from: 'center' } }, '-=0.2')
  }, [])

  useEffect(() => {
    if (gone) return
    holdScroll(true)
    const letters = root.current!.querySelectorAll('[data-l]')
    const t = gsap.fromTo(letters, { fontStretch: '62%', opacity: 0.15 }, { fontStretch: '125%', opacity: 1, duration: 1.1, ease: 'power3.inOut', stagger: 0.07 })
    const least = setTimeout(() => setMin(true), 1500)
    const most = setTimeout(leave, 6000)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && leave()
    window.addEventListener('keydown', key)
    return () => { t.kill(); clearTimeout(least); clearTimeout(most); window.removeEventListener('keydown', key); holdScroll(false) }
  }, [gone, leave])
  useEffect(() => { if (ready && min && !gone) leave() }, [ready, min, gone, leave])

  if (gone) return null
  return (
    <div ref={root} className="fixed inset-0 z-[95]" role="status" aria-label="Loading">
      <div aria-hidden className="absolute inset-0 grid grid-cols-8">{Array.from({ length: 8 }, (_, i) => <i key={i} data-b className="bg-void" style={{ transformOrigin: i % 2 ? 'top' : 'bottom', marginRight: -1 }} />)}</div>
      <div aria-hidden className="gutter absolute inset-0 flex items-center justify-center overflow-hidden">
        <p className="flex overflow-hidden text-[13.5vw] font-bold leading-none tracking-tight">{[...'KATRINE'].map((c, i) => <span key={i} data-l className="block" style={{ fontStretch: '62%' }}>{c}</span>)}</p>
      </div>
      <button className="btn absolute bottom-8 right-6 bg-void" onClick={leave}>Skip intro</button>
    </div>
  )
}
