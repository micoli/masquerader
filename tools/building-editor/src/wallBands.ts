import type { Building } from '../../../src/shared/building/building'
import { contains } from '../../../src/shared/building/geometry'
import { THICK_HALF, type Wall } from '../../../src/shared/building/walls'
import type { Point } from '../../../src/shared/core/types'

// Where a band of wall stands: over the floor, or outside it.
export type BandSide = 'floor' | 'outside'

export interface Band {
  side: BandSide
  corners: Point[]
}

// A wall of a rectangle fills the cells outside it.
const THIN_DEPTH = 1
const PROBE = 0.25

const sameAs = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y) < 1e-6

const bandOf = (side: BandSide, a: Point, b: Point, normal: Point, from: number, to: number): Band => ({
  side,
  corners: [
    { x: a.x + normal.x * from, y: a.y + normal.y * from },
    { x: b.x + normal.x * from, y: b.y + normal.y * from },
    { x: b.x + normal.x * to, y: b.y + normal.y * to },
    { x: a.x + normal.x * to, y: a.y + normal.y * to },
  ],
})

// What a wall occupies once it has its thickness: a polygon wall spreads half over the floor and half outside, a rectangle wall only outside.
export const bandsOf = ({ walls, areas }: Pick<Building, 'walls' | 'areas'>): Band[] => {
  const isFloor = (p: Point) => areas.some((area) => contains(area, p.x, p.y))
  const joined = (wall: Wall, p: Point) => walls.some((other) => other !== wall && (sameAs(other.a, p) || sameAs(other.b, p)))
  return walls.flatMap((wall) => {
    const length = Math.hypot(wall.b.x - wall.a.x, wall.b.y - wall.a.y)
    if (!length) return []
    const along = { x: (wall.b.x - wall.a.x) / length, y: (wall.b.y - wall.a.y) / length }
    const normal = { x: -along.y, y: along.x }
    const middle = { x: (wall.a.x + wall.b.x) / 2, y: (wall.a.y + wall.b.y) / 2 }
    const floorAhead = isFloor({ x: middle.x + normal.x * PROBE, y: middle.y + normal.y * PROBE })
    const floorBehind = isFloor({ x: middle.x - normal.x * PROBE, y: middle.y - normal.y * PROBE })
    const reach = wall.thick ? THICK_HALF : 0
    const a = joined(wall, wall.a) ? { x: wall.a.x - along.x * reach, y: wall.a.y - along.y * reach } : wall.a
    const b = joined(wall, wall.b) ? { x: wall.b.x + along.x * reach, y: wall.b.y + along.y * reach } : wall.b
    const sideOf = (floor: boolean): BandSide => (floor ? 'floor' : 'outside')
    if (!wall.thick) {
      const direction = floorAhead ? -1 : 1
      return [bandOf('outside', a, b, normal, 0, direction * THIN_DEPTH)]
    }
    return [bandOf(sideOf(floorAhead), a, b, normal, 0, THICK_HALF), bandOf(sideOf(floorBehind), a, b, normal, 0, -THICK_HALF)]
  })
}
