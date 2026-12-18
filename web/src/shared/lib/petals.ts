/** A rounded shape with waves along its edge: how many, and how deep compared with its size. */
export interface Petals { count: number; depth: number }
export const SHAPES: readonly Petals[] = [{ count: 4, depth: 0.15 }, { count: 8, depth: 0.065 }, { count: 3, depth: 0.12 }, { count: 6, depth: 0.1 }, { count: 5, depth: 0.12 }]
export const shapeOf = (index: number) => SHAPES[index % SHAPES.length]!

const POINTS = 96
/** The same outline for CSS `clip-path`, filling its box. */
export function petalClip({ count, depth }: Petals): string {
  return `polygon(${Array.from({ length: POINTS }, (_, i) => {
    const angle = (i / POINTS) * Math.PI * 2
    const reach = (50 * (1 + depth * Math.cos(count * angle))) / (1 + depth)
    return `${(50 + reach * Math.cos(angle)).toFixed(2)}% ${(50 - reach * Math.sin(angle)).toFixed(2)}%`
  }).join()})`
}
