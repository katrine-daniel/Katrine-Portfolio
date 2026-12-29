import { useEffect, useRef, useState } from 'react'
import { asset, isReduced } from '../lib/env'

const W = 450
const H = 720
const GROUND = 640
const GAP = 178
const BIRD = ['....kkkkkk....', '...kyyyywwk...', '..kyyyywwwwk..', '.kkkyyywwkwk..', 'kwwwkyywwkwk..', 'kwwwwkyywwwk..', 'kywwykyykkkkk.', '.kkkkyykrrrrrk', '..kooookkkkkk.', '..kooookrrrrk.', '...kkoooookkk.', '.....kkkkk....']
const INK: Record<string, string> = { k: '#3b2716', y: '#f9d42c', w: '#fff', r: '#e8402c', o: '#ee9a1c' }

/** The same rules as the Unreal version, rewritten for the browser: snappy fall, recycled pipes, forgiving hit box. */
export function Flappy() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const press = useRef<() => void>(() => {})
  const [state, setState] = useState<'ready' | 'play' | 'over'>('ready')
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem('flappy-best')) || 0 } catch { return 0 } })

  useEffect(() => {
    const g = canvas.current!.getContext('2d')!
    g.imageSmoothingEnabled = false
    const pic = (n: string) => Object.assign(new Image(), { src: asset(`media/stills/fb-${n}.webp`) })
    const sky = pic('background')
    const base = pic('base')
    const calm = isReduced()
    let mode: 'ready' | 'play' | 'over' = 'ready'
    let y = 320, v = 0, dist = 0, points = 0, overAt = 0, raf = 0, last = performance.now(), visible = true
    const height = () => 90 + Math.random() * (GROUND - GAP - 180)
    let pipes: { x: number; top: number; done: boolean }[] = []
    const reset = () => { y = 320; v = 0; points = 0; setScore(0); pipes = [0, 1, 2].map((i) => ({ x: 560 + i * 235, top: height(), done: false })) }
    reset()

    press.current = () => {
      if (mode === 'over') { if (performance.now() - overAt < 400) return; reset() }
      if (mode !== 'play') { mode = 'play'; setState('play') }
      v = -470
    }
    const die = () => {
      mode = 'over'; overAt = performance.now(); setState('over')
      setBest((b) => { const n = Math.max(b, points); try { localStorage.setItem('flappy-best', String(n)) } catch { /* private mode */ } return n })
    }
    const step = (dt: number) => {
      if (mode === 'ready') { y = 320 + (calm ? 0 : Math.sin(performance.now() / 260) * 9); dist += dt * 175; return }
      if (mode === 'over') { if (y < GROUND - 16) { v += 1900 * dt; y = Math.min(GROUND - 16, y + v * dt) } return }
      v = Math.min(640, v + (v < 0 ? 1250 : 1750) * dt) // heavier on the way down
      y += v * dt
      dist += dt * 175
      for (const p of pipes) {
        p.x -= 175 * dt
        if (p.x < -80) { p.x += 705; p.top = height(); p.done = false } // recycled, never respawned
        if (!p.done && p.x + 34 < 130) { p.done = true; setScore(++points) }
        const inset = 0.85 // hit box 15% smaller than the art
        if (Math.abs(p.x + 34 - 130) < (34 + 18) * inset && (y - 14 * inset < p.top || y + 14 * inset > p.top + GAP)) return die()
      }
      if (y > GROUND - 16) return die()
      if (y < 12) { y = 12; v = 0 }
    }
    const pipe = (x: number, from: number, to: number, lip: number) => {
      const body = g.createLinearGradient(x, 0, x + 68, 0)
      body.addColorStop(0, '#5fbf4e'); body.addColorStop(0.3, '#a6f08c'); body.addColorStop(1, '#4aa33d')
      g.fillStyle = body; g.strokeStyle = '#2c5a27'; g.lineWidth = 3
      g.fillRect(x, from, 68, to - from); g.strokeRect(x, from, 68, to - from)
      g.fillRect(x - 5, lip, 78, 26); g.strokeRect(x - 5, lip, 78, 26)
    }
    const draw = () => {
      g.fillStyle = '#93dbff'; g.fillRect(0, 0, W, H)
      if (sky.complete && sky.naturalWidth) { const w = 1230, h = 460, o = (dist * 0.18) % w; g.drawImage(sky, -o, GROUND - h, w, h); g.drawImage(sky, w - o - 1, GROUND - h, w, h) }
      for (const p of pipes) if (mode !== 'ready') { pipe(p.x, -10, p.top, p.top - 26); pipe(p.x, p.top + GAP, GROUND, p.top + GAP) }
      g.fillStyle = '#d98d4c'; g.fillRect(0, GROUND, W, H)
      if (base.complete && base.naturalWidth) { const w = 890, o = dist % w; const cut = 10, bw = base.naturalWidth - cut * 2, bh = base.naturalHeight; g.drawImage(base, cut, 0, bw, bh, -o, GROUND - 6, w, 86); g.drawImage(base, cut, 0, bw, bh, w - o - 1, GROUND - 6, w, 86) }
      g.save(); g.translate(130, y); g.rotate(mode === 'ready' ? 0 : Math.max(-0.4, Math.min(1.3, v / 520)))
      BIRD.forEach((row, r) => [...row].forEach((c, i) => { if (INK[c]) { g.fillStyle = INK[c]; g.fillRect(i * 3 - 21, r * 3 - 18, 3.2, 3.2) } }))
      g.restore()
    }
    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now
      if (visible) { step(dt); draw() }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas.current!)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [])

  return (
    <div className="mx-auto w-full max-w-[26rem]">
      <button className="relative block w-full touch-manipulation select-none overflow-hidden" aria-label="Flappy Bird. Press space, W or click to flap."
        onPointerDown={(e) => { e.preventDefault(); e.currentTarget.focus({ preventScroll: true }); press.current() }}
        onKeyDown={(e) => { if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) press.current() } }}>
        <canvas ref={canvas} width={W} height={H} className="block w-full" />
        <span className="pointer-events-none absolute inset-x-0 top-[6%] text-center text-5xl font-extrabold text-white [text-shadow:0_3px_0_#2b3037]">{state !== 'ready' && score}</span>
        {state !== 'play' && (
          <span className="pointer-events-none absolute inset-x-6 top-[24%] bg-void/85 px-5 py-5 text-center text-silver">
            <b className="wide block text-2xl">{state === 'ready' ? 'Get ready' : 'Game over'}</b>
            <span className="mt-2 block">{state === 'ready' ? 'Space, W, click or tap to flap' : `Score ${score}. Best ${best}. Press to restart.`}</span>
          </span>
        )}
      </button>
      <p role="status" className="sr-only">{state === 'over' ? `Game over. Score ${score}.` : ''}</p>
    </div>
  )
}
