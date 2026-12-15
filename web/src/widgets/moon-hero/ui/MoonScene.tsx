'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MathUtils, NoColorSpace, TextureLoader, Vector2, type ShaderMaterial, type Texture } from 'three'
import { resized } from '@/shared/lib/image'
import { fragmentShader, vertexShader } from './moon.glsl'

/** The light sits behind the moon on the left, which gives the crescent in the logo. */
const CRESCENT = -2.2
const FULL_TURN = Math.PI * 2
const TURN_SECONDS = 1.9
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

function Moon({ image, still, onReady }: { image: string; still: boolean; onReady: () => void }) {
  const material = useRef<ShaderMaterial>(null)
  const invalidate = useThree((s) => s.invalidate)
  const turn = useRef({ progress: 1, next: null as Texture | null })
  const uniforms = useMemo(() => ({ uFilm: { value: null as Texture | null }, uFilmAspect: { value: 16 / 9 }, uFilmReady: { value: 0 }, uLight: { value: CRESCENT }, uTime: { value: 0 }, uTilt: { value: new Vector2() } }), [])

  useEffect(() => {
    let current = true
    new TextureLoader().load(resized(image, 1200), (texture) => {
      if (!current) return texture.dispose()
      texture.colorSpace = NoColorSpace
      turn.current = { progress: still ? 1 : 0, next: texture }
      invalidate()
      onReady()
    })
    return () => { current = false }
  }, [image, still, invalidate, onReady])

  useFrame(({ pointer }, delta) => {
    const u = material.current?.uniforms
    if (!u) return
    const state = turn.current
    state.progress = Math.min(1, state.progress + delta / TURN_SECONDS)
    u.uLight!.value = CRESCENT + (still ? 0 : ease(state.progress) * FULL_TURN)
    // The film changes while the moon is full and covers it.
    if (state.next && state.progress >= 0.48) {
      ;(u.uFilm!.value as Texture | null)?.dispose()
      const { width, height } = state.next.image as HTMLImageElement
      u.uFilm!.value = state.next
      u.uFilmAspect!.value = width / height
      u.uFilmReady!.value = 1
      state.next = null
    }
    if (still) return
    u.uTime!.value += Math.min(delta, 0.1)
    const tilt = u.uTilt!.value as Vector2
    tilt.set(MathUtils.damp(tilt.x, pointer.x * 0.22, 3, delta), MathUtils.damp(tilt.y, pointer.y * 0.16, 3, delta))
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthTest={false} />
    </mesh>
  )
}

export default function MoonScene({ image, onReady }: { image: string; onReady: () => void }) {
  const still = useReducedMotion() ?? false
  const frame = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={frame} className="absolute inset-[-11%]">
      <Canvas flat linear dpr={[1, 1.75]} frameloop={!visible ? 'never' : still ? 'demand' : 'always'} gl={{ antialias: false, alpha: true, premultipliedAlpha: false }}
        eventSource={typeof document === 'undefined' ? undefined : document.body} eventPrefix="client">
        <Moon image={image} still={still} onReady={onReady} />
      </Canvas>
    </div>
  )
}
