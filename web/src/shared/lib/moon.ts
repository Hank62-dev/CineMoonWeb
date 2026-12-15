const SYNODIC_DAYS = 29.530588853
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14)
const DAY_MS = 86_400_000

/** How far through its cycle the moon is: 0 is new, 0.5 is full. Accurate to within a day. */
export function moonPhase(date: Date): number {
  const days = (date.getTime() - KNOWN_NEW_MOON) / DAY_MS
  return (((days / SYNODIC_DAYS) % 1) + 1) % 1
}

const NAMES = ['Trăng non', 'Trăng lưỡi liềm đầu tháng', 'Trăng thượng huyền', 'Trăng khuyết đầu tháng', 'Trăng tròn', 'Trăng khuyết cuối tháng', 'Trăng hạ huyền', 'Trăng lưỡi liềm cuối tháng']
export const moonName = (phase: number) => NAMES[Math.round(phase * 8) % 8]!

/** SVG outline of the lit part of a moon of radius 1. */
export function litPath(phase: number): string {
  const waxing = phase < 0.5
  const bulge = Math.cos(phase * 2 * Math.PI)
  const outer = waxing ? 1 : 0
  const inner = (bulge > 0) === waxing ? 0 : 1
  return `M0 -1A1 1 0 0 ${outer} 0 1A${Math.abs(bulge).toFixed(3)} 1 0 0 ${inner} 0 -1Z`
}
