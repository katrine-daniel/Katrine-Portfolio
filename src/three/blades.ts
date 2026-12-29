/** The letter K as vertical blades. Shared by the 3D hall and the flat SVG fallback. */
export type Blade = { x: number; y: number; w: number; h: number; z: number; seed: number }

export const EYE = 13 // distance from which the scattered blades line up as a K
const HALF = 4.2
const STEP = 0.172

function random(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
}

/** The vertical spans that the letter covers at a given x. */
function spans(x: number): [number, number][] {
  if (x < -1.75) return [[-HALF, HALF]]
  const c = ((x + 1.75) / 4.9) * HALF
  const lo = c - 1.05
  const hi = Math.min(HALF, c + 1.0)
  return lo < 0.02 ? [[-hi, hi]] : [[lo, hi], [-hi, -lo]]
}

export function kBlades(): Blade[] {
  const r = random(77)
  const out: Blade[] = []
  for (let x = -3; x <= 3.3; x += STEP) {
    for (const [a, b] of spans(x)) {
      let y = a
      while (y < b - 0.01) {
        let h = 0.7 + r() * 2.1
        if (b - y - h < 0.5) h = b - y
        // Most blades stay close, a few hang far back, so the letter shatters unevenly.
        const z = 3.4 - Math.pow(r(), 1.5) * 27
        out.push({ x, y: y + h / 2, w: STEP * 0.84, h: h - 0.035, z, seed: r() })
        y += h
      }
    }
  }
  return out
}

/** Slabs that form the walls of the hall. */
export function wallSlabs() {
  const r = random(1234)
  const out: { x: number; z: number; w: number; d: number; h: number }[] = []
  for (const side of [-1, 1]) for (let z = 9; z > -78; z -= 2.1 + r() * 2.6) out.push({ x: side * (11 + r() * 6), z, w: 0.5 + r() * 1.6, d: 0.4 + r() * 1.8, h: 22 + r() * 34 })
  return out
}
