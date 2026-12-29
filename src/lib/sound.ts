import { useSyncExternalStore } from 'react'

/** Sound is synthesised, off by default, and only starts from a click. */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let on = false
const subs = new Set<() => void>()

function boot() {
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 260
  const room = ctx.createGain()
  room.gain.value = 0.16
  filter.connect(room).connect(master)
  for (const [f, detune] of [[55, 0], [82.4, 4], [110, -6], [164.8, 7]]) {
    const o = ctx.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = f
    o.detune.value = detune
    const g = ctx.createGain()
    g.gain.value = 0.25
    o.connect(g).connect(filter)
    o.start()
  }
  const lfo = ctx.createOscillator()
  const depth = ctx.createGain()
  lfo.frequency.value = 0.07
  depth.gain.value = 120
  lfo.connect(depth).connect(filter.frequency)
  lfo.start()
}

export function toggleSound() {
  if (!ctx) boot()
  on = !on
  void ctx!.resume()
  master!.gain.cancelScheduledValues(ctx!.currentTime)
  master!.gain.setTargetAtTime(on ? 0.5 : 0, ctx!.currentTime, 0.3)
  subs.forEach((f) => f())
}

/** A short struck-metal tick. Silent unless sound is on. */
export function strike(pitch = 1) {
  if (!on || !ctx || !master) return
  const t = ctx.currentTime
  for (const [ratio, level] of [[1, 0.12], [2.76, 0.06], [5.4, 0.03]]) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = 420 * pitch * ratio
    g.gain.setValueAtTime(level, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5 / ratio)
    o.connect(g).connect(master)
    o.start(t)
    o.stop(t + 0.6)
  }
}

export const useSound = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => on)
document.addEventListener('visibilitychange', () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()) })
