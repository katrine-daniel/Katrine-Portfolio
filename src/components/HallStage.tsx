import { Component, Suspense, lazy, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hasWebGL, useNear, useReduced } from '../lib/env'
import { kBlades } from '../three/blades'

const Hall = lazy(() => import('../three/Hall'))

/** Keeps the page alive if a 3D scene fails, by showing its fallback instead. */
export class SceneGuard extends Component<{ fallback: ReactNode; onFail?: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail?.() }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export function FlatK({ className = '' }: { className?: string }) {
  const blades = useMemo(kBlades, [])
  return (
    <svg viewBox="-3.4 -4.4 7 8.8" className={className} aria-hidden>
      {blades.map((b, i) => <rect key={i} x={b.x - b.w / 2} y={-b.y - b.h / 2} width={b.w} height={b.h} fill={b.seed > 0.93 ? '#4c74ff' : '#dfe3e8'} opacity={0.35 + ((b.z + 24) / 28) * 0.6} />)}
    </svg>
  )
}

const Flat = () => <div className="absolute inset-0 overflow-hidden bg-void"><FlatK className="absolute left-1/2 top-[8%] h-[46%] -translate-x-1/2 md:left-auto md:right-[6%] md:top-[9%] md:h-[82%] md:translate-x-0" /></div>

/** A tall section whose scroll position drives the camera. `reverse` flies back out, so the K comes together again. */
export function HallStage({ reverse = false, length, onReady, children }: { reverse?: boolean; length: number; onReady?: () => void; children: ReactNode }) {
  const section = useRef<HTMLElement>(null)
  const progress = useRef(reverse ? 1 : 0)
  const still = useReduced()
  const near = useNear(section, '600px', true)
  const seen = useNear(section, '50px')
  const gl = hasWebGL()

  useEffect(() => {
    if (still) { progress.current = 0; return }
    const t = ScrollTrigger.create({ trigger: section.current, start: reverse ? 'top bottom' : 'top top', end: 'bottom bottom', onUpdate: (s) => { progress.current = reverse ? 1 - Math.min(1, s.progress * 1.12) : s.progress } })
    return () => t.kill()
  }, [still, reverse])
  useEffect(() => { if (!gl) onReady?.() }, [gl, onReady])

  return (
    <section ref={section} className="relative" style={{ height: still || !gl ? undefined : `${length * 100}svh` }}>
      <div className="sticky top-0 h-svh min-h-[34rem] overflow-hidden">
        <div className="absolute inset-0">
          {gl ? near && <SceneGuard fallback={<Flat />} onFail={onReady}><Suspense fallback={null}><Hall progress={progress} running={seen} still={still} onReady={onReady} /></Suspense></SceneGuard> : <Flat />}
        </div>
        {children}
      </div>
    </section>
  )
}
