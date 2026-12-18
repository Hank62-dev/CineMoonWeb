'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion, type MotionValue } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Euler, MathUtils, Matrix3, Matrix4, NoColorSpace, TextureLoader, Vector2, type ShaderMaterial, type Texture } from 'three'
import { SHAPES, type Petals } from '@/shared/lib/petals'
import { fragmentShader, vertexShader } from './glass.glsl'

const lean = new Euler()
const turn = new Matrix4()
const WAVE_SECONDS = 1.9
const MOST_TILT = 0.42

/** Where the glass floats before the dive, in window widths and heights. */
export function rest(width: number, height: number) {
  return width > height ? { x: 0.69, y: 0.55, radius: Math.min(height * 0.36, width * 0.235) } : { x: 0.5, y: 0.67, radius: Math.min(width * 0.4, height * 0.24) }
}
/** Draws itself in, then springs back past its size. */
const breath = (t: number) => (t >= 1 ? 1 : 1 - 0.2 * Math.sin(Math.min(1, t / 0.2) * Math.PI) + 0.16 * Math.sin(Math.max(0, t - 0.2) * 14) * Math.exp(-Math.max(0, t - 0.2) * 5))

interface Props { image: string; shape: Petals; dive: MotionValue<number>; onReady: () => void }
function Glass({ image, shape, dive, still, onReady }: Props & { still: boolean }) {
  const material = useRef<ShaderMaterial>(null)
  const invalidate = useThree((s) => s.invalidate)
  const state = useRef({ wave: 1, next: null as { texture: Texture; shape: Petals } | null, x: 0, y: 0, shown: false })
  const uniforms = useMemo(() => ({
    uFilm: { value: null as Texture | null }, uBefore: { value: null as Texture | null }, uFilmAspect: { value: 16 / 9 }, uReady: { value: 0 }, uTime: { value: 4 },
    uSize: { value: new Vector2(1, 1) }, uCenter: { value: new Vector2(0.5, 0.5) }, uRadius: { value: 1 }, uDive: { value: 0 }, uWave: { value: 1 }, uMorph: { value: 1 }, uWobble: { value: 0 },
    uFrom: { value: new Vector2(SHAPES[0]!.count, SHAPES[0]!.depth) }, uTo: { value: new Vector2(SHAPES[0]!.count, SHAPES[0]!.depth) }, uTurn: { value: new Matrix3() },
  }), [])

  useEffect(() => {
    let current = true
    new TextureLoader().load(image, (texture) => {
      if (!current) return texture.dispose()
      texture.colorSpace = NoColorSpace
      texture.anisotropy = 4
      state.current.next = { texture, shape }
      invalidate()
      onReady()
    })
    return () => { current = false }
  }, [image, shape, invalidate, onReady])
  useEffect(() => dive.on('change', () => invalidate()), [dive, invalidate])

  useFrame(({ pointer, size }, delta) => {
    const u = material.current?.uniforms as typeof uniforms | undefined
    if (!u) return
    const s = state.current
    const step = Math.min(delta, 0.05)
    if (s.next) {
      if (u.uBefore.value !== u.uFilm.value) u.uBefore.value?.dispose()
      u.uBefore.value = u.uFilm.value ?? s.next.texture
      u.uFilm.value = s.next.texture
      const { width, height } = s.next.texture.image as HTMLImageElement
      u.uFilmAspect.value = width / height
      u.uFrom.value.copy(u.uTo.value)
      u.uTo.value.set(s.next.shape.count, s.next.shape.depth)
      s.wave = still ? 1 : 0
      s.next = null
    }
    s.wave = Math.min(1, s.wave + step / WAVE_SECONDS)
    u.uWave.value = s.wave
    u.uMorph.value = MathUtils.smoothstep(s.wave, 0.08, 0.5)
    u.uWobble.value = s.wave < 1 ? Math.sin(s.wave * Math.PI) ** 2 : 0
    if (u.uFilm.value) u.uReady.value = still ? 1 : MathUtils.damp(u.uReady.value, 1, 4, step)

    const into = dive.get()
    const { x, y, radius } = rest(size.width, size.height)
    const fall = into * into
    u.uSize.value.set(size.width, size.height)
    u.uCenter.value.set(MathUtils.lerp(x, 0.5, fall), MathUtils.lerp(y, 0.5, fall))
    u.uRadius.value = (radius * (1 - fall) + Math.hypot(size.width, size.height) * 1.7 * fall) * (1 + (breath(s.wave) - 1) * (1 - into))
    u.uDive.value = into
    if (!still) {
      u.uTime.value += step
      s.x = MathUtils.damp(s.x, pointer.x * MOST_TILT + Math.sin(u.uTime.value * 0.5) * 0.13, 3, step)
      s.y = MathUtils.damp(s.y, pointer.y * MOST_TILT * 0.7 + Math.cos(u.uTime.value * 0.4) * 0.1, 3, step)
    }
    const flat = 1 - into
    lean.set(s.y * flat, -s.x * flat, (still ? 0.1 : u.uTime.value * 0.07) + fall * 0.6)
    u.uTurn.value.setFromMatrix4(turn.makeRotationFromEuler(lean))
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} depthTest={false} />
    </mesh>
  )
}

export default function GlassScene(props: Props) {
  const still = useReducedMotion() ?? false
  const frame = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={frame} className="absolute inset-0">
      <Canvas flat linear dpr={[1, 1.5]} frameloop={!visible ? 'never' : still ? 'demand' : 'always'} gl={{ antialias: false }}
        eventSource={typeof document === 'undefined' ? undefined : document.body} eventPrefix="client">
        <Glass {...props} still={still} />
      </Canvas>
    </div>
  )
}
