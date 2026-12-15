export const PER_ROW = 10
const ROW_STEP = 25
const LEAST_ROWS = 3
const MOST_ROWS = 5
const radians = (degrees: number) => (degrees * Math.PI) / 180

export interface Spot { film: number; yaw: number; pitch: number }
/** Places every film on the inside of a dome, in rows around the viewer. Short lists repeat until the rows are full. */
export function layDome(count: number): Spot[] {
  if (count === 0) return []
  const rows = Math.min(MOST_ROWS, Math.max(LEAST_ROWS, Math.ceil(count / PER_ROW)))
  return Array.from({ length: rows * PER_ROW }, (_, i) => {
    const row = Math.floor(i / PER_ROW)
    return { film: i % count, yaw: radians(((i % PER_ROW) + (row % 2) / 2) * (360 / PER_ROW)), pitch: radians(((rows - 1) / 2 - row) * ROW_STEP) }
  })
}
/** Shortest way from one angle to another. */
export const turnTo = (from: number, to: number) => { const d = (to - from) % (Math.PI * 2); return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d }
