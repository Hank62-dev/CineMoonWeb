'use client'

import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { BoxGeometry, Color, MathUtils, Object3D, SRGBColorSpace, TextureLoader, Vector3, type InstancedMesh, type Texture } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { resized } from '@/shared/lib/image'
import { seatId } from '../model/seats'

export interface AuditoriumProps {
  rows: number; seatsPerRow: number; backdropUrl: string
  premiumRows: string[]; taken: Set<string>; selected: string[]
  /** Look at the screen from this seat. Null shows the whole room. */
  viewFrom: string | null
  onToggle: (seat: string) => void
}

const ROW_GAP = 1.3
const SEAT_GAP = 0.82
const RISE = 0.42
const FIRST_ROW_Z = 5.4
const EYE_HEIGHT = 1.25
const COLORS = { free: new Color('#6f57c9'), premium: new Color('#a58bf5'), taken: new Color('#221440'), selected: new Color('#ffe58a').multiplyScalar(3) }

function place(row: number, column: number, seatsPerRow: number): [number, number, number] {
  const x = (column - (seatsPerRow - 1) / 2) * SEAT_GAP + (column >= seatsPerRow / 2 ? 0.35 : -0.35)
  // Rows bend gently around the screen.
  return [x, row * RISE, FIRST_ROW_Z + row * ROW_GAP - x * x * 0.028]
}

function Seats({ rows, seatsPerRow, premiumRows, taken, selected, onToggle }: AuditoriumProps) {
  const mesh = useRef<InstancedMesh>(null)
  const invalidate = useThree((s) => s.invalidate)
  const geometry = useMemo(() => {
    const cushion = new BoxGeometry(0.6, 0.2, 0.55).translate(0, 0.42, 0)
    const back = new BoxGeometry(0.6, 0.72, 0.14).rotateX(0.16).translate(0, 0.82, 0.32)
    const arms = [-0.34, 0.34].map((x) => new BoxGeometry(0.08, 0.1, 0.5).translate(x, 0.64, 0.04))
    return mergeGeometries([cushion, back, ...arms])
  }, [])
  const seats = useMemo(() => Array.from({ length: rows * seatsPerRow }, (_, i) => ({ id: seatId(Math.floor(i / seatsPerRow), i % seatsPerRow), at: place(Math.floor(i / seatsPerRow), i % seatsPerRow, seatsPerRow) })), [rows, seatsPerRow])

  useLayoutEffect(() => {
    const dummy = new Object3D()
    seats.forEach(({ at }, i) => {
      dummy.position.set(...at)
      dummy.rotation.y = at[0] * 0.035
      dummy.updateMatrix()
      mesh.current!.setMatrixAt(i, dummy.matrix)
    })
    mesh.current!.instanceMatrix.needsUpdate = true
    mesh.current!.computeBoundingSphere()
  }, [seats])
  useLayoutEffect(() => {
    seats.forEach(({ id }, i) => {
      const kind = selected.includes(id) ? 'selected' : taken.has(id) ? 'taken' : premiumRows.includes(id[0]!) ? 'premium' : 'free'
      mesh.current!.setColorAt(i, COLORS[kind])
    })
    mesh.current!.instanceColor!.needsUpdate = true
    invalidate()
  }, [seats, taken, selected, premiumRows, invalidate])

  function pick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation()
    // A drag is not a choice.
    if (event.delta < 6 && event.instanceId !== undefined) onToggle(seats[event.instanceId]!.id)
  }
  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, seats.length]} onClick={pick}>
      <meshStandardMaterial roughness={0.75} />
    </instancedMesh>
  )
}

function Screen({ url }: { url: string }) {
  const [texture, setTexture] = useState<Texture | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let loaded: Texture | undefined
    let current = true
    new TextureLoader().load(resized(url, 1200), (t) => {
      if (!current) return t.dispose()
      t.colorSpace = SRGBColorSpace
      // Leaves out the black bars of widescreen frames.
      t.repeat.y = 0.74
      t.offset.y = 0.13
      loaded = t
      setTexture(t)
      invalidate()
    })
    return () => { current = false; loaded?.dispose() }
  }, [url, invalidate])
  return (
    <mesh position={[0, 4.3, -3]}>
      <planeGeometry args={[14.4, 6]} />
      <meshBasicMaterial key={texture ? 'film' : 'blank'} map={texture} color={texture ? '#ffffff' : '#43258a'} toneMapped={false} />
    </mesh>
  )
}

function CameraRig({ rows, seatsPerRow, viewFrom }: Pick<AuditoriumProps, 'rows' | 'seatsPerRow' | 'viewFrom'>) {
  const { invalidate, size } = useThree()
  const still = useReducedMotion() ?? false
  const look = useRef(new Vector3(0, 2.2, 2))
  const goal = useMemo(() => {
    if (viewFrom) {
      const [x, y, z] = place(viewFrom.charCodeAt(0) - 65, Number(viewFrom.slice(1)) - 1, seatsPerRow)
      return { at: new Vector3(x, y + EYE_HEIGHT, z - 0.1), look: new Vector3(x * 0.15, 3.9, -3) }
    }
    const back = FIRST_ROW_Z + rows * ROW_GAP
    // Narrow windows need more distance to fit the room.
    const distance = Math.max(1, 1.55 / (size.width / size.height))
    return { at: new Vector3(0, (rows * RISE + 5.6) * distance, back + 2.6 * distance), look: new Vector3(0, 1.2, 3.2) }
  }, [viewFrom, rows, seatsPerRow, size])

  useEffect(() => invalidate(), [goal, invalidate])
  useFrame(({ camera }, delta) => {
    const step = Math.min(delta, 0.05)
    for (const axis of ['x', 'y', 'z'] as const) {
      camera.position[axis] = still ? goal.at[axis] : MathUtils.damp(camera.position[axis], goal.at[axis], 3.2, step)
      look.current[axis] = still ? goal.look[axis] : MathUtils.damp(look.current[axis], goal.look[axis], 3.2, step)
    }
    camera.lookAt(look.current)
    if (camera.position.distanceTo(goal.at) > 0.01 || look.current.distanceTo(goal.look) > 0.01) invalidate()
  })
  return null
}

export default function AuditoriumScene(props: AuditoriumProps) {
  return (
    <Canvas frameloop="demand" dpr={[1, 1.75]} camera={{ position: [0, 14, 30], fov: 52 }} aria-hidden>
      <color attach="background" args={['#0f0722']} />
      <ambientLight intensity={0.75} color="#b9a6ff" />
      <pointLight position={[0, 4.5, 0]} intensity={130} color="#dcd3ff" decay={1.7} />
      <directionalLight position={[0, 9, 18]} intensity={0.7} color="#f9e9a9" />
      <Screen url={props.backdropUrl} />
      <Seats {...props} />
      {Array.from({ length: props.rows }, (_, row) => (
        <mesh key={row} position={[0, row * RISE - 0.25, FIRST_ROW_Z + row * ROW_GAP]}>
          <boxGeometry args={[18, 0.5, ROW_GAP]} />
          <meshStandardMaterial color="#1d1040" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, -0.5, 1]}><boxGeometry args={[18, 0.5, 9]} /><meshStandardMaterial color="#180c36" roughness={1} /></mesh>
      <CameraRig rows={props.rows} seatsPerRow={props.seatsPerRow} viewFrom={props.viewFrom} />
    </Canvas>
  )
}
