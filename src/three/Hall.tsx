import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EYE, kBlades, wallSlabs } from './blades'

type Props = {
  /** 0 = the K is whole, 1 = the camera has flown through it. */
  progress: MutableRefObject<number>
  running: boolean
  still: boolean
  onReady?: () => void
}

const FLOOR = -4.75
const smooth = (t: number) => t * t * (3 - 2 * t)

/** A studio of softboxes, baked once, so the steel has something to reflect. */
function useStudio() {
  const { gl, scene } = useThree()
  useLayoutEffect(() => {
    const room = new THREE.Scene()
    const box = new THREE.BoxGeometry()
    const add = (color: string, power: number, p: [number, number, number], s: [number, number, number]) => {
      const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }))
      m.position.set(...p)
      m.scale.set(...s)
      room.add(m)
    }
    const shell = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: '#0a0c10', side: THREE.BackSide }))
    shell.scale.setScalar(40)
    room.add(shell)
    add('#ffffff', 5, [-5, 7, 15], [9, 5, 0.2])
    add('#cfd9ee', 2.2, [7, 1, 16], [3, 12, 0.2])
    add('#4c74ff', 5, [15, -2, 4], [0.2, 9, 7])
    add('#6b5cff', 2.4, [-16, -4, -3], [0.2, 5, 9])
    add('#ffffff', 3, [0, 18, -6], [14, 0.2, 3])
    const pmrem = new THREE.PMREMGenerator(gl)
    const target = pmrem.fromScene(room, 0.03)
    scene.environment = target.texture
    pmrem.dispose()
    return () => { target.dispose(); box.dispose(); scene.environment = null }
  }, [gl, scene])
}

const dummy = new THREE.Object3D()

function Letter({ still, arrive }: { still: boolean; arrive: MutableRefObject<number> }) {
  const blades = useMemo(kBlades, [])
  const top = useRef<THREE.InstancedMesh>(null)
  const under = useRef<THREE.InstancedMesh>(null)
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime
    const loose = Math.pow(1 - arrive.current, 2)
    blades.forEach((b, i) => {
      // Sliding a blade along the sight line while scaling it keeps the letter intact from the entrance.
      const z = b.z + Math.sin(t * 0.35 + b.seed * 40) * 0.7
      const s = (EYE - z) / EYE
      const y = b.y * s + loose * (b.seed - 0.5) * 34
      dummy.position.set(b.x * s, y, z - loose * b.seed * 12)
      dummy.rotation.set(0, loose * (b.seed - 0.5) * 5, 0)
      dummy.scale.set(b.w * s, b.h * s, 0.09 * s)
      dummy.updateMatrix()
      top.current!.setMatrixAt(i, dummy.matrix)
      dummy.position.y = 2 * FLOOR - y
      dummy.updateMatrix()
      under.current!.setMatrixAt(i, dummy.matrix)
    })
    top.current!.instanceMatrix.needsUpdate = true
    under.current!.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <instancedMesh ref={top} args={[undefined, undefined, blades.length]} frustumCulled={false}><boxGeometry /><meshStandardMaterial color="#c9d0da" metalness={1} roughness={0.27} /></instancedMesh>
      <instancedMesh ref={under} args={[undefined, undefined, blades.length]} frustumCulled={false}><boxGeometry /><meshStandardMaterial color="#7f8894" metalness={1} roughness={0.5} /></instancedMesh>
    </>
  )
}

function Walls() {
  const slabs = useMemo(wallSlabs, [])
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    slabs.forEach((s, i) => {
      dummy.position.set(s.x, FLOOR, s.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(s.w, s.h * 2, s.d)
      dummy.updateMatrix()
      ref.current!.setMatrixAt(i, dummy.matrix)
    })
    ref.current!.instanceMatrix.needsUpdate = true
  }, [slabs])
  return <instancedMesh ref={ref} args={[undefined, undefined, slabs.length]} frustumCulled={false}><boxGeometry /><meshStandardMaterial color="#565e69" metalness={0.95} roughness={0.42} /></instancedMesh>
}

const DOORS = /* glsl */ `
varying vec2 v;
// Distance to an upright rectangle, in world units.
float slab(vec2 p, vec2 c, vec2 h){ vec2 d = abs(p - c) - h; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
vec3 door(vec2 p, float x, vec3 tint){
  float d = slab(p, vec2(x, 1.), vec2(1.9, 10.8));
  float lit = smoothstep(.12, -.12, d);
  float fall = .72 + .28 * smoothstep(-9., 11., p.y);
  return vec3(.93, .96, 1.) * lit * fall + tint * (exp(-max(d, 0.) * .34) * .5 + exp(-max(d, 0.) * .085) * .24) * (1. - lit);
}
void main(){
  vec2 p = (v - .5) * vec2(150., 90.);
  vec3 c = door(p, -8., vec3(.3, .46, 1.)) + door(p, 8., vec3(.5, .38, 1.));
  // A touch of grain stops the falloff from banding.
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .012;
  gl_FragColor = vec4(c, clamp(max(c.r, max(c.g, c.b)) * 1.6, 0., 1.));
}`

/** Two doorways of light at the far end: software on the left, games on the right. */
function Glow() {
  return (
    <mesh position={[0, 5, -82]}>
      <planeGeometry args={[150, 90]} />
      <shaderMaterial transparent depthWrite={false} fog={false}
        vertexShader="varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }"
        fragmentShader={DOORS} />
    </mesh>
  )
}

function Dust({ still }: { still: boolean }) {
  const dot = useMemo(() => {
    const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 })
    const g = c.getContext('2d')!
    const r = g.createRadialGradient(16, 16, 0, 16, 16, 16)
    r.addColorStop(0, '#fff')
    r.addColorStop(1, 'rgb(255 255 255 / 0)')
    g.fillStyle = r
    g.fillRect(0, 0, 32, 32)
    return new THREE.CanvasTexture(c)
  }, [])
  const ref = useRef<THREE.Points>(null)
  const pos = useMemo(() => Float32Array.from({ length: 900 * 3 }, (_, i) => (i % 3 === 0 ? (Math.random() - 0.5) * 24 : i % 3 === 1 ? Math.random() * 14 - 4.5 : 12 - Math.random() * 60)), [])
  useFrame((_, dt) => {
    if (still) return
    const a = ref.current!.geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < a.count; i++) {
      let y = a.getY(i) + dt * (0.06 + (i % 7) * 0.018)
      if (y > 9.5) y = -4.5
      a.setY(i, y)
    }
    a.needsUpdate = true
  })
  return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry><pointsMaterial map={dot} color="#c3cee6" size={0.07} transparent opacity={0.65} depthWrite={false} /></points>
}

function Rig({ progress, still, arrive, onReady }: Omit<Props, 'running'> & { arrive: MutableRefObject<number> }) {
  const lamp = useRef<THREE.PointLight>(null)
  const eased = useRef(progress.current)
  const mouse = useRef(new THREE.Vector2())
  const started = useRef(false)
  const look = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => {
    const f = (e: PointerEvent) => { if (e.pointerType === 'mouse') mouse.current.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2) }
    window.addEventListener('pointermove', f)
    return () => window.removeEventListener('pointermove', f)
  }, [])
  useFrame(({ camera, size }, delta) => {
    const cam = camera as THREE.PerspectiveCamera
    const dt = Math.min(delta, 0.05)
    if (!started.current) { started.current = true; onReady?.() }
    arrive.current = still ? 1 : Math.min(1, arrive.current + dt / 2.1)
    eased.current = still ? progress.current : THREE.MathUtils.damp(eased.current, progress.current, 6, dt)
    const p = smooth(THREE.MathUtils.clamp(eased.current, 0, 1))

    // The path follows one sight line through the open side of the K, so it never meets a blade.
    const travel = p * 50
    const sway = still ? 0 : 1 - p * 0.5
    // Once past the last blade it drifts back to the middle, to face both doors.
    const home = smooth(THREE.MathUtils.clamp((travel - 36) / 14, 0, 1))
    const x = (2.2 / EYE) * travel * (1 - home) + mouse.current.x * 0.55 * sway
    const y = mouse.current.y * 0.35 * sway
    cam.position.x = THREE.MathUtils.damp(cam.position.x, x, still ? 1e3 : 4, dt)
    cam.position.y = THREE.MathUtils.damp(cam.position.y, y, still ? 1e3 : 4, dt)
    cam.position.z = EYE - travel
    look.set(cam.position.x * (1 - p), y * 0.2 + p * 0.6, cam.position.z - 20)
    cam.lookAt(look)
    cam.rotateZ(Math.sin(p * Math.PI) * -0.13)

    const aspect = size.width / size.height
    const wide = aspect > 1.05
    cam.fov = wide ? 39 : THREE.MathUtils.radToDeg(2 * Math.atan(0.3 / aspect))
    // Shift the frame so the letter sits beside the words, then recentre in flight.
    const off = 1 - smooth(Math.min(1, p * 1.6))
    cam.setViewOffset(size.width, size.height, wide ? -size.width * 0.225 * off : 0, wide ? 0 : size.height * 0.2 * off, size.width, size.height)
    cam.updateProjectionMatrix()
    lamp.current!.position.set(cam.position.x + mouse.current.x * 7, mouse.current.y * 5, cam.position.z - 6)
  })
  return <pointLight ref={lamp} color="#7f9cff" intensity={still ? 40 : 90} distance={26} decay={1.7} />
}

function World(props: Omit<Props, 'running'>) {
  const arrive = useRef(props.still ? 1 : 0)
  useStudio()
  return (
    <>
      <color attach="background" args={['#07080a']} />
      <fog attach="fog" args={['#07080a', 13, 74]} />
      <Rig {...props} arrive={arrive} />
      <Glow />
      <Walls />
      <Letter still={props.still} arrive={arrive} />
      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR, -30]}><planeGeometry args={[90, 110]} /><meshStandardMaterial color="#050608" metalness={0.6} roughness={0.35} transparent opacity={0.86} /></mesh>
      <Dust still={props.still} />
    </>
  )
}

export default function Hall({ running, ...props }: Props) {
  return (
    <Canvas aria-hidden dpr={[1, 1.6]} gl={{ antialias: true, powerPreference: 'high-performance' }} camera={{ fov: 39, near: 0.1, far: 140, position: [0, 0, EYE] }} frameloop={running ? (props.still ? 'demand' : 'always') : 'never'}>
      <World {...props} />
    </Canvas>
  )
}
