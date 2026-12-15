export type ScreenFormat = '2D' | '3D'
export interface Cinema { id: string; name: string; city: string }
export interface Auditorium { id: string; name: string; rows: number; seatsPerRow: number }

const FIRST_ROW = 'A'.charCodeAt(0)
export const rowLabel = (index: number) => String.fromCharCode(FIRST_ROW + index)

/** Seats are written as row letter then number, such as "E7". */
export function hasSeat({ rows, seatsPerRow }: Pick<Auditorium, 'rows' | 'seatsPerRow'>, seat: string): boolean {
  const match = /^([A-Z])([1-9]\d?)$/.exec(seat)
  return !!match && match[1]!.charCodeAt(0) - FIRST_ROW < rows && Number(match[2]) <= seatsPerRow
}
