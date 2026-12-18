'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CylinderGeometry, Color, DoubleSide, MathUtils, Object3D, SphereGeometry, Vector3, type BufferGeometry, type Group, type InstancedMesh } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const MOST = 300
/** Enough to heap over the rim. */
const IN_BUCKET = 125
const PER_PORTION = 34
const HEAP = 1.1
const RADIUS = 0.27
const GRAVITY = 15
const RIM = 1.9
/** The floor kernels may roll on: as wide as the view at that depth. */
const EDGE = 0.25
const BACK = -1.6
const FRONT = 2.6
const wallAt = (y: number) => 1.12 + (y / RIM) * 0.38

/** One popped kernel: a few soft lobes around a toasted heart. */
function kernel(): BufferGeometry {
  const lobes = [[0, 0.1, 0, 0.17], [0.15, 0, 0.05, 0.15], [-0.13, 0.02, 0.09, 0.14], [0.02, -0.02, -0.15, 0.15], [0.02, -0.13, 0.05, 0.11]]
  return mergeGeometries(lobes.map(([x, y, z, r]) => new SphereGeometry(r, 10, 8).translate(x!, y!, z!)))
}

interface Grain { at: Vector3; speed: Vector3; turn: Vector3; spin: Vector3; inside: boolean; alive: boolean }

/** Popcorn with just enough physics: it jumps out of the bucket, piles up, spills over and rolls away from the pointer. */
function Popcorn({ portions, still }: { portions: number; still: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  const geometry = useMemo(() => kernel(), [])
  const dummy = useMemo(() => new Object3D(), [])
  const { camera, pointer } = useThree()
  const grains = useRef<Grain[]>([])
  const popped = useRef({ count: 0, wait: 0 })
  const wanted = Math.min(MOST, IN_BUCKET + portions * PER_PORTION)

  useEffect(() => {
    const shades = ['#fff6da', '#ffedb8', '#ffd98a', '#fffaf0'].map((c) => new Color(c))
    for (let i = 0; i < MOST; i++) mesh.current!.setColorAt(i, shades[(i * 7) % 4]!)
    mesh.current!.instanceColor!.needsUpdate = true
    grains.current = Array.from({ length: MOST }, () => ({ at: new Vector3(0, -50, 0), speed: new Vector3(), turn: new Vector3(Math.random() * 6, Math.random() * 6, 0), spin: new Vector3(), inside: true, alive: false }))
  }, [])

  useFrame((_, rawDelta) => {
    const all = grains.current
    if (all.length === 0) return
    const steps = still && popped.current.count < wanted ? 90 : 2
    const dt = Math.min(rawDelta, 1 / 30) / (still ? 1 : steps)
    const p = popped.current
    const hand = new Vector3(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position)
    hand.multiplyScalar(-camera.position.z / hand.z).add(camera.position)

    for (let step = 0; step < steps; step++) {
      p.wait -= dt
      if (p.count < wanted && p.wait <= 0) {
        const g = all[p.count++]!
        const a = Math.random() * Math.PI * 2
        // The bucket fills quietly; what you add jumps high and spills.
        const extra = p.count > IN_BUCKET
        const out = extra ? 1.5 : 0.1
        g.at.set(Math.cos(a) * 0.5, extra ? 1.9 : 0.4 + (p.count / IN_BUCKET) * 2, Math.sin(a) * 0.5)
        g.speed.set(Math.cos(a) * out, extra ? 6.5 + Math.random() * 2.5 : 1 + Math.random(), Math.sin(a) * out)
        g.spin.set(Math.random() * 12 - 6, Math.random() * 12 - 6, Math.random() * 12 - 6)
        g.alive = true
        p.wait = 0.022
      } else if (p.count > wanted) { const g = all[--p.count]!; g.alive = false; g.at.y = -50 }

      for (let i = 0; i < p.count; i++) {
        const g = all[i]!
        g.speed.y -= GRAVITY * dt
        g.at.addScaledVector(g.speed, dt)
        const r = Math.hypot(g.at.x, g.at.z)
        const stays = i < IN_BUCKET
        if (g.at.y > RIM && !stays) g.inside = r < wallAt(RIM)
        else {
          // The first ones never leave the bucket: above the rim they are kept in a heap that narrows towards the top.
          const wall = wallAt(Math.min(g.at.y, RIM)) - Math.max(0, g.at.y - RIM) * HEAP
          const limit = g.inside ? Math.max(0, wall - RADIUS * 1.25) : wall + RADIUS
          if (g.inside ? r > limit : r < limit) {
            const nx = g.at.x / (r || 1); const nz = g.at.z / (r || 1)
            g.at.x = nx * limit; g.at.z = nz * limit
            const out = g.speed.x * nx + g.speed.z * nz
            g.speed.x -= out * nx * 1.2; g.speed.z -= out * nz * 1.2
          }
        }
        if (g.at.y < RADIUS * 0.8) { g.at.y = RADIUS * 0.8; g.speed.y *= -0.3; g.speed.x *= 0.93; g.speed.z *= 0.93; g.spin.multiplyScalar(0.9) }
        if (!g.inside) {
          g.at.z = MathUtils.clamp(g.at.z, BACK, FRONT)
          const side = (camera.position.z - g.at.z) * EDGE
          g.at.x = MathUtils.clamp(g.at.x, -side, side)
        }
        const reach = Math.hypot(g.at.x - hand.x, g.at.y - hand.y)
        if (!still && reach < 0.65 && g.at.y > 1 && g.at.z > -0.5) { g.speed.x += (g.at.x - hand.x) * 26 * dt; g.speed.y += 24 * dt }
      }
      for (let i = 0; i < p.count; i++) for (let j = i + 1; j < p.count; j++) {
        const a = all[i]!; const b = all[j]!
        const dx = b.at.x - a.at.x; const dy = b.at.y - a.at.y; const dz = b.at.z - a.at.z
        const d2 = dx * dx + dy * dy + dz * dz
        const least = RADIUS * 1.7
        if (d2 > least * least || d2 < 1e-6 || a.inside !== b.inside) continue
        const d = Math.sqrt(d2); const push = ((least - d) / d) * 0.5
        a.at.x -= dx * push; a.at.y -= dy * push; a.at.z -= dz * push; b.at.x += dx * push; b.at.y += dy * push; b.at.z += dz * push
        const closing = ((b.speed.x - a.speed.x) * dx + (b.speed.y - a.speed.y) * dy + (b.speed.z - a.speed.z) * dz) / d2
        if (closing < 0) { const k = closing * 0.55; a.speed.x += dx * k; a.speed.y += dy * k; a.speed.z += dz * k; b.speed.x -= dx * k; b.speed.y -= dy * k; b.speed.z -= dz * k }
      }
    }
    for (let i = 0; i < MOST; i++) {
      const g = all[i]!
      g.speed.multiplyScalar(0.995)
      const fast = Math.min(1, g.speed.length() * 0.6)
      g.turn.addScaledVector(g.spin, rawDelta * fast)
      dummy.position.copy(g.at); dummy.rotation.set(g.turn.x, g.turn.y, g.turn.z); dummy.scale.setScalar(g.alive ? 0.95 + (i % 5) * 0.07 : 0); dummy.updateMatrix()
      mesh.current!.setMatrixAt(i, dummy.matrix)
    }
    mesh.current!.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[geometry, undefined, MOST]} frustumCulled={false} castShadow receiveShadow><meshStandardMaterial roughness={0.85} /></instancedMesh>
}

/** The striped bucket, with a disc on its front. */
function Bucket() {
  const geometry = useMemo(() => {
    const g = new CylinderGeometry(wallAt(RIM), wallAt(0), RIM, 64, 1, true).toNonIndexed().translate(0, RIM / 2, 0)
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <group>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial side={DoubleSide} roughness={0.55} onBeforeCompile={(shader) => {
          shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWrap;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWrap = uv;')
          shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vWrap;').replace('#include <color_fragment>', `#include <color_fragment>
            float stripe = step(0.5, fract(vWrap.x * 14.0));
            vec3 paint = mix(vec3(1.0, 0.92, 0.72), vec3(0.17, 0.03, 0.72), stripe);
            vec2 m = vec2(fract(vWrap.x + 0.5) - 0.5, (vWrap.y - 0.46) * 0.235);
            float disc = length(m);
            paint = mix(paint, vec3(0.05, 0.005, 0.12), step(disc, 0.079));
            paint = mix(paint, vec3(1.0, 0.77, 0.25), step(disc, 0.066) * step(0.060, length(m - vec2(0.026, 0.010))));
            diffuseColor.rgb = paint;`)
        }} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[wallAt(0), 48]} /><meshStandardMaterial color="#2a1263" /></mesh>
      <mesh position={[0, RIM, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[wallAt(RIM), 0.045, 12, 72]} /><meshStandardMaterial color="#fff5d6" /></mesh>
    </group>
  )
}

const CUP_SPOTS = [[1.75, 0.9], [-1.75, 0.9], [2.1, -0.3], [-2.1, -0.3], [0.95, 1.75], [-0.95, 1.75], [1.75, 2.1], [-1.75, 2.1]] as const
function Cup({ color, spot }: { color: string; spot: readonly [number, number] }) {
  const group = useRef<Group>(null)
  const speed = useRef(0)
  useFrame((_, delta) => {
    const g = group.current!
    const dt = Math.min(delta, 1 / 30)
    speed.current += ((1 - g.scale.y) * 170 - speed.current * 11) * dt
    g.scale.y += speed.current * dt
    g.scale.x = g.scale.z = Math.max(0.01, 1 + (1 - g.scale.y) * 0.5)
  })
  return (
    <group ref={group} position={[spot[0], 0, spot[1]]} scale={[0.3, 0.05, 0.3]}>
      <mesh position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.52, 0.38, 1.5, 40]} /><meshStandardMaterial color={color} roughness={0.35} /></mesh>
      <mesh position={[0, 1.54, 0]} castShadow><cylinderGeometry args={[0.5, 0.57, 0.13, 40]} /><meshStandardMaterial color="#fff5d6" roughness={0.3} /></mesh>
      <mesh position={[0.12, 1.95, 0]} rotation={[0, 0, -0.16]} castShadow><cylinderGeometry args={[0.05, 0.05, 1, 16]} /><meshStandardMaterial color="#ff8095" roughness={0.3} /></mesh>
      <mesh position={[0, 0.8, 0.465]} rotation={[0.093, 0, 0]}><circleGeometry args={[0.17, 32]} /><meshStandardMaterial color="#ffe389" /></mesh>
    </group>
  )
}

function Rig() {
  useFrame(({ camera, pointer, size }, delta) => {
    const near = size.width / size.height > 0.9 ? 8.4 : 10.2
    camera.position.x = MathUtils.damp(camera.position.x, pointer.x * 1.3, 3, delta)
    camera.position.y = MathUtils.damp(camera.position.y, 3.5 + pointer.y * 0.6, 3, delta)
    camera.position.z = MathUtils.damp(camera.position.z, near, 3, delta)
    camera.lookAt(0, 1.7, 0)
  })
  return null
}

export default function PopcornScene({ portions, cups }: { portions: number; cups: string[] }) {
  const still = useReducedMotion() ?? false
  const frame = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={frame} aria-hidden className="absolute inset-0">
      <Canvas shadows="percentage" dpr={[1, 1.75]} frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 3.5, 11], fov: 38 }}>
        <hemisphereLight args={['#fffdf2', '#e39a2e', 2.1]} />
        <directionalLight position={[3.5, 7, 5]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-4} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><shadowMaterial color="#7a3d00" opacity={0.3} /></mesh>
        <Bucket />
        <Popcorn portions={portions} still={still} />
        {cups.slice(0, CUP_SPOTS.length).map((color, i) => <Cup key={i} color={color} spot={CUP_SPOTS[i]!} />)}
        <Rig />
      </Canvas>
    </div>
  )
}
