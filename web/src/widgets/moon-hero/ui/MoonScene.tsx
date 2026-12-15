'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion, type MotionValue } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MathUtils, NoColorSpace, TextureLoader, Vector2, type ShaderMaterial, type Texture } from 'three'
import { fragmentShader, vertexShader } from './moon.glsl'

/** The light sits behind the moon on the left, which gives the crescent in the logo. */
const CRESCENT = -2.2
const FULL_TURN = Math.PI * 2
const TURN_SECONDS = 1.9
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/** Where the moon sits before the dive, in window widths and heights. */
function rest(width: number, height: number) {
  return width > height ? { x: 0.7, y: 0.5, radius: Math.min(height * 0.43, width * 0.28) } : { x: 0.5, y: 0.66, radius: width * 0.44 }
}

function Moon({ image, dive, still, onReady }: { image: string; dive: MotionValue<number>; still: boolean; onReady: () => void }) {
  const material = useRef<ShaderMaterial>(null)
  const invalidate = useThree((s) => s.invalidate)
  const turn = useRef({ progress: 1, next: null as Texture | null })
  const uniforms = useMemo(() => ({
    uFilm: { value: null as Texture | null }, uFilmAspect: { value: 16 / 9 }, uFilmReady: { value: 0 }, uLight: { value: CRESCENT }, uTime: { value: 0 }, uTilt: { value: new Vector2() },
    uSize: { value: new Vector2(1, 1) }, uCenter: { value: new Vector2(0.5, 0.5) }, uRadius: { value: 1 }, uDive: { value: 0 },
  }), [])

  useEffect(() => {
    let current = true
    new TextureLoader().load(image, (texture) => {
      if (!current) return texture.dispose()
      texture.colorSpace = NoColorSpace
      turn.current = { progress: still ? 1 : 0, next: texture }
      invalidate()
      onReady()
    })
    return () => { current = false }
  }, [image, still, invalidate, onReady])
  useEffect(() => dive.on('change', () => invalidate()), [dive, invalidate])

  useFrame(({ pointer, size }, delta) => {
    const u = material.current?.uniforms as typeof uniforms | undefined
    if (!u) return
    const into = dive.get()
    const { x, y, radius } = rest(size.width, size.height)
    const fall = into * into
    u.uSize.value.set(size.width, size.height)
    u.uCenter.value.set(MathUtils.lerp(x, 0.5, fall), MathUtils.lerp(y, 0.5, fall))
    u.uRadius.value = radius * (1 - fall) + Math.hypot(size.width, size.height) * 1.5 * fall
    u.uDive.value = into

    const state = turn.current
    state.progress = Math.min(1, state.progress + delta / TURN_SECONDS)
    u.uLight.value = CRESCENT - fall * 0.5 + (still ? 0 : ease(state.progress) * FULL_TURN)
    // The film changes while the moon is full and covers it.
    if (state.next && state.progress >= 0.48) {
      u.uFilm.value?.dispose()
      const { width, height } = state.next.image as HTMLImageElement
      u.uFilm.value = state.next
      u.uFilmAspect.value = width / height
      u.uFilmReady.value = 1
      state.next = null
    }
    if (still) return
    u.uTime.value += Math.min(delta, 0.1)
    const tilt = u.uTilt.value
    tilt.set(MathUtils.damp(tilt.x, pointer.x * 0.22, 3, delta), MathUtils.damp(tilt.y, pointer.y * 0.16, 3, delta))
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} depthTest={false} />
    </mesh>
  )
}

export default function MoonScene({ image, dive, onReady }: { image: string; dive: MotionValue<number>; onReady: () => void }) {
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
        <Moon image={image} dive={dive} still={still} onReady={onReady} />
      </Canvas>
    </div>
  )
}
