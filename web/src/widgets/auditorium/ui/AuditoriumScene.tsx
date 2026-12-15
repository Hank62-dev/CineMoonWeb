'use client'

import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Color, MathUtils, Matrix4, NoBlending, Object3D, SRGBColorSpace, TextureLoader, Vector3, type InstancedMesh, type Mesh, type Texture } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { seatId } from '../model/seats'
import { FILM, SCREEN } from '../model/screen'

export interface AuditoriumProps {
  rows: number; seatsPerRow: number; backdropUrl: string
  premiumRows: string[]; taken: Set<string>; selected: string[]
  /** Look at the screen from this seat. Null shows the whole room. */
  viewFrom: string | null
  onToggle: (seat: string) => void
  /** Gives the CSS transform that lays the film exactly over the screen. It sits behind the canvas, so seats in front still cover it. */
  onPlace: (transform: string) => void
  /** Cuts the screen out of the picture so that element shows through. */
  filmRunning: boolean
}

const ROW_GAP = 1.3
const SEAT_GAP = 0.82
const RISE = 0.42
const FIRST_ROW_Z = 5.4
const EYE_HEIGHT = 1.25
const COLORS = { free: new Color('#6a35f2'), premium: new Color('#ff8095'), taken: new Color('#20103f'), selected: new Color('#ffe58a').multiplyScalar(3) }

function place(row: number, column: number, seatsPerRow: number): [number, number, number] {
  const x = (column - (seatsPerRow - 1) / 2) * SEAT_GAP + (column >= seatsPerRow / 2 ? 0.35 : -0.35)
  // Rows bend gently around the screen.
  return [x, row * RISE, FIRST_ROW_Z + row * ROW_GAP - x * x * 0.028]
}

function Seats({ rows, seatsPerRow, premiumRows, taken, selected, onToggle }: AuditoriumProps) {
  const mesh = useRef<InstancedMesh>(null)
  const invalidate = useThree((s) => s.invalidate)
  const geometry = useMemo(() => {
    const cushion = new RoundedBoxGeometry(0.62, 0.24, 0.58, 3, 0.09).translate(0, 0.42, 0)
    const back = new RoundedBoxGeometry(0.62, 0.8, 0.2, 3, 0.09).rotateX(0.16).translate(0, 0.82, 0.32)
    const arms = [-0.34, 0.34].map((x) => new RoundedBoxGeometry(0.1, 0.12, 0.52, 2, 0.04).translate(x, 0.64, 0.04))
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

const combined = new Matrix4()
const pixels = new Matrix4()
/** The CSS transform that puts an element over a mesh as the camera sees it. Both divide by w, so the matrices carry over. */
function overlay(projection: Matrix4, view: Matrix4, model: Matrix4, window: { width: number; height: number }): string {
  pixels.set(SCREEN.width / FILM.width, 0, 0, -SCREEN.width / 2, 0, -SCREEN.height / FILM.height, 0, SCREEN.height / 2, 0, 0, 1, 0, 0, 0, 0, 1)
  const e = combined.copy(projection).multiply(view).multiply(model).multiply(pixels).elements
  const column = (i: number) => [(window.width / 2) * (e[i]! + e[i + 3]!), (window.height / 2) * (e[i + 3]! - e[i + 1]!), i === 8 ? 1 : 0, e[i + 3]!]
  return `matrix3d(${[0, 4, 8, 12].flatMap(column).map((v) => v.toFixed(8)).join()})`
}

function Screen({ url, onPlace, filmRunning }: { url: string; onPlace: AuditoriumProps['onPlace']; filmRunning: boolean }) {
  const mesh = useRef<Mesh>(null)
  const [texture, setTexture] = useState<Texture | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let loaded: Texture | undefined
    let current = true
    new TextureLoader().load(url, (t) => {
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
  useEffect(() => invalidate(), [filmRunning, invalidate])
  useFrame(({ camera, size }) => {
    if (mesh.current) onPlace(overlay(camera.projectionMatrix, camera.matrixWorldInverse, mesh.current.matrixWorld, size))
  })
  return (
    <>
      <mesh ref={mesh} position={[...SCREEN.at]}>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        {filmRunning
          ? <meshBasicMaterial key="window" color="#000000" opacity={0} transparent blending={NoBlending} />
          : <meshBasicMaterial key={texture ? 'film' : 'blank'} map={texture} color={texture ? '#ffffff' : '#43258a'} toneMapped={false} />}
      </mesh>
      <mesh position={[0, SCREEN.at[1], SCREEN.at[2] - 0.06]}><planeGeometry args={[SCREEN.width + 0.3, SCREEN.height + 0.3]} /><meshBasicMaterial color="#05010f" /></mesh>
    </>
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
    <Canvas frameloop="demand" className="absolute! inset-0" dpr={[1, 1.75]} camera={{ position: [0, 14, 30], fov: 52 }} aria-hidden>
      <ambientLight intensity={0.75} color="#b9a6ff" />
      <pointLight position={[0, 4.5, 0]} intensity={130} color="#dcd3ff" decay={1.7} />
      <directionalLight position={[0, 9, 18]} intensity={0.7} color="#f9e9a9" />
      <Screen url={props.backdropUrl} onPlace={props.onPlace} filmRunning={props.filmRunning} />
      <Seats {...props} />
      {Array.from({ length: props.rows }, (_, row) => (
        <mesh key={row} position={[0, row * RISE - 0.25, FIRST_ROW_Z + row * ROW_GAP]}>
          <boxGeometry args={[18, 0.5, ROW_GAP]} />
          <meshStandardMaterial color="#1d0d4a" roughness={1} />
        </mesh>
      ))}
      {/* Lights along the steps of the aisle. */}
      {Array.from({ length: props.rows }, (_, row) => <mesh key={row} position={[0, row * RISE + 0.02, FIRST_ROW_Z + (row - 0.48) * ROW_GAP]}><boxGeometry args={[0.5, 0.03, 0.05]} /><meshBasicMaterial color="#ffe389" toneMapped={false} /></mesh>)}
      <mesh position={[0, -0.5, 1]}><boxGeometry args={[18, 0.5, 9]} /><meshStandardMaterial color="#180c36" roughness={1} /></mesh>
      <CameraRig rows={props.rows} seatsPerRow={props.seatsPerRow} viewFrom={props.viewFrom} />
    </Canvas>
  )
}
