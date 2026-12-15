'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { BufferAttribute, BufferGeometry, MathUtils, NoColorSpace, PlaneGeometry, TextureLoader, Vector2, type IUniform, type Mesh, type PerspectiveCamera, type ShaderMaterial, type Texture } from 'three'
import loadImage from '@/shared/lib/image'
import { layDome, turnTo, type Spot } from '../model/layout'

const RADIUS = 10
const WIDTH = MathUtils.degToRad(33)
const HEIGHT = MathUtils.degToRad(22)
const MOST_PITCH = 0.62
const DRIFT = 0.035
/** Looking a little low leaves room for the title under the film. */
const LOWER = 0.1
const FIRST_ROW = MathUtils.degToRad(12.5)
const SMALL = 320

/** A piece of the dome: a plane bent so that every point is the same distance from the viewer. */
function bentPanel() {
  const panel = new PlaneGeometry(1, 1, 20, 12)
  const at = panel.attributes.position!
  for (let i = 0; i < at.count; i++) {
    const yaw = at.getX(i) * WIDTH
    const pitch = at.getY(i) * HEIGHT
    at.setXYZ(i, RADIUS * Math.sin(yaw) * Math.cos(pitch), RADIUS * Math.sin(pitch), -RADIUS * Math.cos(yaw) * Math.cos(pitch))
  }
  return panel
}
const vertexShader = /* glsl */ `varying vec2 vUv; varying vec2 vScreen; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vScreen = gl_Position.xy / gl_Position.w; }`
const fragmentShader = /* glsl */ `
varying vec2 vUv, vScreen; uniform sampler2D uFilm; uniform float uReady, uNear; uniform vec2 uSpeed;
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) - r; }
void main() {
  vec2 size = vec2(1.5, 1.0);
  float d = box((vUv - 0.5) * size, size * 0.485, 0.5 * mix(0.12, 0.42, 1.0 - uNear));
  float inside = smoothstep(fwidth(d), -fwidth(d), d);
  if (inside < 0.01) discard;
  vec2 uv = 0.5 + (vUv - 0.5) * vec2(0.84, 0.74) * mix(1.0, 0.9, uNear);
  vec2 s = uSpeed * 0.06;
  vec3 film = vec3(texture2D(uFilm, uv + s).r, texture2D(uFilm, uv).g, texture2D(uFilm, uv - s).b);
  // Frames away from the middle of the view sink into the night.
  float light = mix(0.62, 1.0, uNear) * smoothstep(2.1, 0.5, length(vScreen) - uNear * 0.6);
  gl_FragColor = vec4(mix(vec3(0.17, 0.07, 0.40), film, uReady) * light + vec3(0.10, 0.03, 0.26) * (1.0 - light), inside);
}`

interface Uniforms extends Record<string, IUniform> { uFilm: { value: Texture | null }; uReady: { value: number }; uNear: { value: number }; uSpeed: { value: Vector2 } }
function Frame({ spot, index, url, near, speed }: { spot: Spot; index: number; url: string; near: React.RefObject<number>; speed: React.RefObject<Vector2> }) {
  const mesh = useRef<Mesh>(null)
  const material = useRef<ShaderMaterial>(null)
  const geometry = useMemo(() => bentPanel(), [])
  const uniforms = useMemo((): Uniforms => ({ uFilm: { value: null }, uReady: { value: 0 }, uNear: { value: 0 }, uSpeed: { value: new Vector2() } }), [])
  const loaded = useRef<'none' | 'small' | 'large'>('none')
  useEffect(() => {
    const u = material.current!.uniforms as Uniforms
    new TextureLoader().load(loadImage({ src: url, width: SMALL }), (t) => { if (loaded.current === 'none') { loaded.current = 'small'; t.colorSpace = NoColorSpace; u.uFilm.value = t } else t.dispose() })
    return () => { u.uFilm.value?.dispose() }
  }, [url])
  useFrame((_, delta) => {
    const u = (mesh.current?.material as ShaderMaterial | undefined)?.uniforms as Uniforms | undefined
    if (!u || !mesh.current) return
    const chosen = near.current === index
    if (chosen && loaded.current === 'small') {
      loaded.current = 'large'
      new TextureLoader().load(url, (t) => { t.colorSpace = NoColorSpace; u.uFilm.value?.dispose(); u.uFilm.value = t })
    }
    u.uSpeed.value.copy(speed.current)
    if (u.uFilm.value) u.uReady.value = MathUtils.damp(u.uReady.value, 1, 4, delta)
    u.uNear.value = MathUtils.damp(u.uNear.value, chosen ? 1 : 0, 6, delta)
    mesh.current.scale.setScalar(1 - u.uNear.value * 0.2)
    mesh.current.renderOrder = chosen ? 2 : 1
  })
  return (
    <group rotation={[0, -spot.yaw, 0]}><group rotation={[spot.pitch, 0, 0]}>
      <mesh ref={mesh} geometry={geometry}><shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthTest={false} /></mesh>
    </group></group>
  )
}

function Stars() {
  const geometry = useMemo(() => {
    const at = new Float32Array(1800)
    for (let i = 0; i < 600; i++) { const y = 1 - (i / 599) * 2; const r = Math.sqrt(1 - y * y); const a = i * 2.39996; at.set([Math.cos(a) * r * 30, y * 30, Math.sin(a) * r * 30], i * 3) }
    return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3))
  }, [])
  return <points geometry={geometry} renderOrder={0}><pointsMaterial size={1.6} sizeAttenuation={false} color="#d9c9ff" transparent opacity={0.7} /></points>
}

export interface DomeHandle { look: (step: number, row?: number) => void }
interface Props { urls: string[]; handle: React.RefObject<DomeHandle | null>; onNear: (film: number) => void; onPress: (film: number) => void }

function Dome({ urls, handle, onNear, onPress }: Props) {
  const { gl, camera, invalidate } = useThree()
  const still = useReducedMotion() ?? false
  const spots = useMemo(() => layDome(urls.length), [urls.length])
  const near = useRef(-1)
  const speed = useRef(new Vector2())
  const view = useRef({ yaw: 0, pitch: 0, toYaw: 0, toPitch: FIRST_ROW, touched: false })

  useEffect(() => {
    const element = gl.domElement
    const v = view.current
    let last: { x: number; y: number; moved: number } | null = null
    const perPixel = () => (MathUtils.degToRad((camera as PerspectiveCamera).fov) / element.clientHeight) * 1.35
    const down = (e: PointerEvent) => { last = { x: e.clientX, y: e.clientY, moved: 0 }; v.touched = true }
    const move = (e: PointerEvent) => {
      if (!last) return
      const dx = e.clientX - last.x; const dy = e.clientY - last.y
      last = { x: e.clientX, y: e.clientY, moved: last.moved + Math.abs(dx) + Math.abs(dy) }
      v.toYaw -= dx * perPixel()
      if (e.pointerType === 'mouse') v.toPitch = MathUtils.clamp(v.toPitch + dy * perPixel(), -MOST_PITCH, MOST_PITCH)
      invalidate()
    }
    const up = (e: PointerEvent) => {
      const was = last
      last = null
      if (!was || was.moved > 8 || e.type !== 'pointerup') return
      // Which frame lies under the pointer: turn the pointer into a direction and take the closest.
      const box = element.getBoundingClientRect()
      const half = Math.tan(MathUtils.degToRad((camera as PerspectiveCamera).fov) / 2)
      const yaw = v.yaw + Math.atan(((e.clientX - box.left) / box.width * 2 - 1) * half * (box.width / box.height))
      const pitch = v.pitch - LOWER + Math.atan((1 - ((e.clientY - box.top) / box.height) * 2) * half)
      const hit = closest(yaw, pitch)
      if (hit === near.current) onPress(spots[hit]!.film)
      else { v.toYaw = v.yaw + turnTo(v.yaw, spots[hit]!.yaw); v.toPitch = MathUtils.clamp(spots[hit]!.pitch, -MOST_PITCH, MOST_PITCH); invalidate() }
    }
    element.addEventListener('pointerdown', down)
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
    return () => { element.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }
    function closest(yaw: number, pitch: number) { let best = 0; let least = Infinity; spots.forEach((s, i) => { const d = Math.hypot(turnTo(yaw, s.yaw), s.pitch - pitch); if (d < least) { least = d; best = i } }); return best }
  }, [gl, camera, spots, onPress, invalidate])

  useImperativeHandle(handle, () => ({
      look: (step, row = 0) => {
        const v = view.current
        const from = spots[near.current]
        if (!from) return
        v.touched = true
        // The next frame over in the wanted direction.
        let best: Spot | null = null; let least = Infinity
        for (const s of spots) {
          const dx = turnTo(from.yaw, s.yaw); const dy = from.pitch - s.pitch
          if (s === from || (step && (Math.sign(dx) !== step || Math.abs(dy) > 0.1)) || (row && Math.sign(dy) !== row)) continue
          const d = Math.abs(dx) + Math.abs(dy) * (row ? 2 : 1)
          if (d < least) { least = d; best = s }
        }
        if (best) { v.toYaw = v.yaw + turnTo(v.yaw, best.yaw); v.toPitch = MathUtils.clamp(best.pitch, -MOST_PITCH, MOST_PITCH); invalidate() }
      },
  }), [spots, invalidate])

  useFrame(({ camera: eye, size }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const v = view.current
    const c = eye as PerspectiveCamera
    if (!v.touched && !still) v.toYaw += DRIFT * delta
    const before = [v.yaw, v.pitch] as const
    v.yaw = still ? v.toYaw : MathUtils.damp(v.yaw, v.toYaw, 5, delta)
    v.pitch = still ? v.toPitch : MathUtils.damp(v.pitch, v.toPitch, 5, delta)
    speed.current.set(MathUtils.clamp((v.yaw - before[0]) / delta / 6, -0.6, 0.6), MathUtils.clamp((v.pitch - before[1]) / delta / 6, -0.6, 0.6))
    // Moving fast opens the view, like being thrown forward.
    const wide = size.width > size.height ? 58 : 72
    c.fov = MathUtils.damp(c.fov, wide + speed.current.length() * 26, 4, delta)
    c.rotation.set(v.pitch - LOWER, -v.yaw, speed.current.x * -0.05, 'YXZ')
    c.updateProjectionMatrix()

    let best = 0; let least = Infinity
    spots.forEach((s, i) => { const d = Math.hypot(turnTo(v.yaw, s.yaw), s.pitch - v.pitch); if (d < least) { least = d; best = i } })
    if (best !== near.current) { near.current = best; onNear(spots[best]!.film) }
  })
  return <>{spots.map((spot, i) => <Frame key={i} index={i} spot={spot} url={urls[spot.film]!} near={near} speed={speed} />)}</>
}

export default function DomeScene(props: Props) {
  const still = useReducedMotion() ?? false
  const frame = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={frame} aria-hidden className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing">
      <Canvas flat linear dpr={[1, 1.75]} frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 0, 0], fov: still ? 58 : 110, near: 0.1, far: 60 }}>
        <Stars />
        <Dome {...props} />
      </Canvas>
    </div>
  )
}
