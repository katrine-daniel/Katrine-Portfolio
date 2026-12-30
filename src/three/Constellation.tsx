import { useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { skills, targets } from '../data/skills'

type Labels = MutableRefObject<Map<string, HTMLElement>>
export type Spots = MutableRefObject<{ at: Map<string, { x: number; y: number }>; hot: string | null }>
type Drag = MutableRefObject<{ x: number; y: number; held: boolean }>

/** Skills sit on an inner ring by group, projects on an outer shell near the skills they use. */
export function layout() {
  const at = new Map<string, THREE.Vector3>()
  const groups = ['Interface', 'Systems', 'Worlds'] as const
  groups.forEach((g, gi) => {
    const list = skills.filter((s) => s.group === g)
    const base = (gi / 3) * Math.PI * 2 + 0.5
    list.forEach((s, i) => {
      const a = base + ((i + 0.5) / list.length - 0.5) * 2.0
      at.set(s.id, new THREE.Vector3(Math.cos(a) * 3.4, (((i * 2) % 5) - 2) * 1.05 + (gi - 1) * 0.3, Math.sin(a) * 3.4))
    })
  })
  targets.forEach((t, i) => {
    const c = new THREE.Vector3()
    skills.filter((s) => s.used.includes(t.id)).forEach((s) => c.add(at.get(s.id)!))
    const a = Math.atan2(c.z, c.x) + (i % 2 ? 0.28 : -0.28)
    at.set(t.id, new THREE.Vector3(Math.cos(a) * 5.3, (((i * 7) % 6) - 2.5) * 0.95, Math.sin(a) * 5.3))
  })
  return at
}

function Field({ active, labels, drag, spots, still }: { active: string | null; labels: Labels; drag: Drag; spots: Spots; still: boolean }) {
  const group = useRef<THREE.Group>(null)
  const at = useMemo(layout, [])
  const links = useMemo(() => skills.flatMap((s) => s.used.filter((u) => at.has(u)).map((u) => [s.id, u] as const)), [at])
  const lines = useRef<THREE.LineSegments>(null)
  const nodes = useRef<Map<string, THREE.Mesh>>(new Map())
  const shifts = useRef(new Map<string, number>())
  const over = useRef(false)
  const spin = useRef({ y: 0.4, x: 0.16 })
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(links.flatMap(([a, b]) => [...at.get(a)!.toArray(), ...at.get(b)!.toArray()]), 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(links.length * 6), 3))
    return g
  }, [links, at])
  const lit = useMemo(() => {
    if (!active) return null
    const s = new Set([active])
    links.forEach(([a, b]) => { if (a === active) s.add(b); if (b === active) s.add(a) })
    return s
  }, [active, links])
  const v = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.05)
    const d = drag.current
    if (!still && !d.held && !active && !over.current) spin.current.y += dt * 0.07
    spin.current.y += d.x * 0.006
    spin.current.x = THREE.MathUtils.clamp(spin.current.x + d.y * 0.004, -0.6, 0.7)
    d.x *= d.held ? 0 : 0.92
    d.y *= d.held ? 0 : 0.92
    const g = group.current!
    g.rotation.set(spin.current.x, spin.current.y, 0)
    const cam = camera as THREE.PerspectiveCamera
    cam.position.z = Math.max(14.5, 17 / (size.width / size.height))
    g.updateMatrixWorld()

    const c = lines.current!.geometry.attributes.color as THREE.BufferAttribute
    links.forEach(([a, b], i) => {
      const on = !!active && (a === active || b === active)
      const [r, gg, bl] = on ? [0.36, 0.5, 1] : lit ? [0.035, 0.04, 0.05] : [0.12, 0.14, 0.18]
      for (const k of [0, 1]) c.setXYZ(i * 2 + k, r, gg, bl)
    })
    c.needsUpdate = true

    let touched = false
    const placed: { x: number; y: number; w: number }[] = []
    at.forEach((p, id) => {
      const on = !lit || lit.has(id)
      const mesh = nodes.current.get(id)
      if (mesh) {
        const s = THREE.MathUtils.damp(mesh.scale.x, id === active ? 1.7 : on ? 1 : 0.55, 8, dt)
        mesh.scale.setScalar(s)
        if (!still) mesh.rotation.y += dt * (id === active ? 1.4 : 0.25)
      }
      const el = labels.current.get(id)
      if (!el) return
      v.copy(p).applyMatrix4(g.matrixWorld)
      const depth = THREE.MathUtils.clamp((v.z + 5.5) / 11, 0, 1)
      v.project(camera)
      const half = el.offsetWidth / 2 + 2
      const mx = ((v.x + 1) / 2) * size.width
      const x = THREE.MathUtils.clamp(mx, half, size.width - half)
      let y = ((1 - v.y) / 2) * size.height
      spots.current.at.set(id, { x: mx, y })
      // Visible names step down past each other, so none are printed on top of another.
      const crowd = !!lit?.has(id) || skills.some((s) => s.id === id)
      const free = y
      if (crowd) {
        const w = el.offsetWidth
        // Top to bottom, one pass: y only grows, so this always ends.
        placed.sort((p1, p2) => p1.y - p2.y)
        for (const o of placed) if (Math.abs(o.x - x) < (o.w + w) / 2 && Math.abs(o.y - y) < 26) y = o.y + 26.5
        placed.push({ x, y, w })
      }
      const shift = still ? y - free : THREE.MathUtils.damp(shifts.current.get(id) ?? y - free, y - free, 9, dt)
      shifts.current.set(id, shift)
      // First to the marker, then aside to where the name fits.
      el.style.transform = `translate(-50%, 14px) translate(${mx}px, ${free}px) translate(${x - mx}px, ${shift}px)`
      // Project names stay hidden until a linked skill is picked, which keeps the field readable.
      const skill = skills.some((s) => s.id === id)
      const show = lit ? (on ? 1 : skill ? 0.55 : 0) : skill ? 0.6 + depth * 0.4 : 0
      const pointed = spots.current.hot === id || el.matches(':hover, :focus-visible')
      touched ||= pointed
      el.style.opacity = String(pointed ? 1 : show)
      // A hidden project name takes no clicks. Its marker does, through the field's own handler.
      el.style.pointerEvents = show > 0 ? 'auto' : 'none'
      el.style.zIndex = String(Math.round(depth * 20) + (id === active ? 30 : 0))
    })
    over.current = touched
  })

  return (
    <group ref={group}>
      <lineSegments ref={lines} geometry={geometry}><lineBasicMaterial vertexColors transparent blending={THREE.AdditiveBlending} depthWrite={false} /></lineSegments>
      {[...at].map(([id, p]) => {
        const skill = skills.find((s) => s.id === id)
        return (
          <mesh key={id} position={p} ref={(m) => { if (m) nodes.current.set(id, m) }}>
            {!skill ? <boxGeometry args={[0.07, 0.42, 0.07]} /> : skill.group === 'Interface' ? <boxGeometry args={[0.36, 0.36, 0.06]} /> : skill.group === 'Systems' ? <octahedronGeometry args={[0.27]} /> : <icosahedronGeometry args={[0.29]} />}
            <meshStandardMaterial color={skill ? '#d5dbe4' : '#5f7fff'} metalness={skill ? 0.75 : 0.2} roughness={0.3} flatShading emissive={skill ? '#1a2030' : '#2440b0'} />
          </mesh>
        )
      })}
    </group>
  )
}

export default function Constellation({ running, ...rest }: { active: string | null; labels: Labels; drag: Drag; spots: Spots; still: boolean; running: boolean }) {
  return (
    <Canvas aria-hidden dpr={[1, 1.6]} camera={{ fov: 42, position: [0, 0, 14.5] }} frameloop={running ? 'always' : 'never'}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[6, 9, 8]} intensity={3.4} />
      <directionalLight position={[-8, -4, 3]} intensity={2.2} color="#4c74ff" />
      <fog attach="fog" args={['#07080a', 14, 40]} />
      <Field {...rest} />
    </Canvas>
  )
}
