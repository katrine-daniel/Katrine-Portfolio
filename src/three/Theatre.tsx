import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { asset } from '../lib/env'

export type Reel = { id: string; focus: number; footage: boolean; still: string }

const fragment = /* glsl */ `
varying vec2 v;
uniform sampler2D a, b;
uniform vec4 fa, fb; // image aspect, focus, unused
uniform float t, mixer, aspect, push;
uniform vec2 mouse;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., g = .5; for (int i = 0; i < 4; i++){ s += g * noise(p); p = p * 2.03 + 7.1; g *= .5; } return s; }
vec2 cover(vec2 uv, vec4 f){
  float r = aspect / f.x;
  return r > 1. ? vec2(uv.x, (uv.y - .5) / r + .5) : vec2((uv.x - .5) * r + clamp(f.y, r * .5, 1. - r * .5), uv.y);
}
void main(){
  vec2 p = vec2(v.x * aspect, v.y);
  // The pointer drags the picture like a finger through water.
  vec2 d = p - vec2(mouse.x * aspect, mouse.y);
  float ring = exp(-dot(d, d) * 26.) * push;
  vec2 ripple = normalize(d + 1e-4) * sin(length(d) * 46. - t * 7.) * ring * .012;
  float n = fbm(p * 2.6 + t * .06);
  vec2 flow = vec2(fbm(p * 3.1 + 11.), fbm(p * 3.1 + 29.)) - .5;
  // A liquid front crosses the stage and carries the new picture in behind it.
  float edge = smoothstep(0., .34, mixer * 1.7 - v.x * .75 - n * .62);
  float swell = edge * (1. - edge) * 4.;
  vec3 A = texture2D(a, cover(v + ripple + flow * swell * .32, fa)).rgb;
  vec3 B = texture2D(b, cover(v + ripple - flow * swell * .32, fb)).rgb;
  vec3 c = mix(A, B, edge) + vec3(.3, .45, 1.) * swell * .1;
  gl_FragColor = vec4(c, 1.);
}`

function Stage({ reels, index, running }: { reels: Reel[]; index: number; running: boolean }) {
  const { size } = useThree()
  const mat = useRef<THREE.ShaderMaterial>(null)
  const cache = useRef(new Map<string, { tex: THREE.Texture; video?: HTMLVideoElement; aspect: number; ready: boolean }>())
  const shown = useRef(-1)
  const want = useRef(index)
  want.current = index

  const load = useMemo(() => (r: Reel) => {
    let e = cache.current.get(r.id)
    if (e) return e
    if (r.footage) {
      const video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous', src: asset(`media/games/${r.id}-loop.mp4`) })
      const tex = new THREE.VideoTexture(video)
      e = { tex, video, aspect: 2, ready: false }
      const entry = e
      video.addEventListener('loadeddata', () => { entry.aspect = video.videoWidth / video.videoHeight; entry.ready = true })
    } else {
      const tex = new THREE.TextureLoader().load(asset(r.still), (x) => { const i = x.image as HTMLImageElement; entry.aspect = i.width / i.height; entry.ready = true })
      e = { tex, aspect: 2, ready: false }
      const entry = e
    }
    cache.current.set(r.id, e)
    return e
  }, [])

  useEffect(() => {
    const all = cache.current
    return () => { all.forEach((e) => { e.video?.pause(); e.video?.removeAttribute('src'); e.video?.load(); e.tex.dispose() }); all.clear(); shown.current = -1 }
  }, [])
  useEffect(() => {
    cache.current.forEach((e, id) => { if (running && id === reels[index].id) void e.video?.play().catch(() => {}); else if (!running) e.video?.pause() })
  }, [running, index, reels])

  const uniforms = useMemo(() => {
    const blank = new THREE.DataTexture(new Uint8Array([7, 8, 10, 255]), 1, 1)
    blank.needsUpdate = true
    return { a: { value: blank as THREE.Texture }, b: { value: blank as THREE.Texture }, fa: { value: new THREE.Vector4(2, 0.5) }, fb: { value: new THREE.Vector4(2, 0.5) }, t: { value: 0 }, mixer: { value: 1 }, aspect: { value: 1 }, push: { value: 0 }, mouse: { value: new THREE.Vector2(0.5, 0.5) } }
  }, [])

  useFrame(({ pointer }, delta) => {
    const u = mat.current!.uniforms as typeof uniforms
    const dt = Math.min(delta, 0.05)
    u.t.value += dt
    u.aspect.value = size.width / size.height
    const mx = pointer.x / 2 + 0.5
    const my = pointer.y / 2 + 0.5
    const speed = Math.hypot(mx - u.mouse.value.x, my - u.mouse.value.y)
    u.push.value = THREE.MathUtils.damp(u.push.value, Math.min(1, speed * 9), 5, dt)
    u.mouse.value.x = THREE.MathUtils.damp(u.mouse.value.x, mx, 7, dt)
    u.mouse.value.y = THREE.MathUtils.damp(u.mouse.value.y, my, 7, dt)
    u.mixer.value = Math.min(1, u.mixer.value + dt / 1.25)
    if (want.current === shown.current || u.mixer.value < 1) return
    const reel = reels[want.current]
    const next = load(reel)
    void next.video?.play().catch(() => {})
    if (!next.ready) return
    const prev = shown.current >= 0 ? reels[shown.current] : null
    u.a.value = u.b.value
    u.fa.value.copy(u.fb.value)
    u.b.value = next.tex
    u.fb.value.set(next.aspect, reel.focus, 0, 0)
    u.mixer.value = 0
    shown.current = want.current
    if (prev && prev.id !== reel.id) setTimeout(() => { if (reels[shown.current]?.id !== prev.id) cache.current.get(prev.id)?.video?.pause() }, 1400)
  })
  return <mesh frustumCulled={false}><planeGeometry args={[2, 2]} /><shaderMaterial ref={mat} uniforms={uniforms} fragmentShader={fragment} vertexShader="varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }" depthTest={false} /></mesh>
}

export default function Theatre(props: { reels: Reel[]; index: number; running: boolean }) {
  return <Canvas aria-hidden flat linear dpr={[1, 1.5]} gl={{ antialias: false }} frameloop={props.running ? 'always' : 'never'} eventSource={document.getElementById('root')!} eventPrefix="client"><Stage {...props} /></Canvas>
}
