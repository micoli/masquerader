import type { Point } from '../core/types'
import type { Area } from './furnish'
import { contains, onSegment } from './geometry'

export interface Segment {
  a: Point
  b: Point
}

// A wall of a polygon is drawn and collided with 0.5 on each side of its line; a wall of a rectangle only fills the cells outside it.
export interface Wall extends Segment {
  thick: boolean
  // Between two rooms, floor on both sides.
  divides: boolean
}

// What stops a player: the segment, inflated by `half` on every side.
export interface Block extends Segment {
  half: number
}

export const THICK_HALF = 0.5

const EPSILON = 1e-9
const SIDE = 0.01
const GAP_TOLERANCE = 0.05

const cornersOf = ({ x, y, width, height }: Area): Point[] => [
  { x, y },
  { x: x + width, y },
  { x: x + width, y: y + height },
  { x, y: y + height },
]

export const edgesOf = (area: Area): Segment[] => {
  const corners = area.points ?? cornersOf(area)
  return corners.map((a, i) => ({ a, b: corners[(i + 1) % corners.length]! }))
}

// Where along the edge, from 0 to 1, another edge starts, ends or crosses it.
const cutsOf = (edge: Segment, others: Segment[]): number[] => {
  const dx = edge.b.x - edge.a.x
  const dy = edge.b.y - edge.a.y
  const along = (p: Point) => ((p.x - edge.a.x) * dx + (p.y - edge.a.y) * dy) / (dx * dx + dy * dy)
  const cuts: number[] = []
  others.forEach((other) => {
    ;[other.a, other.b].forEach((p) => {
      if (onSegment(edge.a, edge.b, p)) cuts.push(along(p))
    })
    const ex = other.b.x - other.a.x
    const ey = other.b.y - other.a.y
    const denominator = dx * ey - dy * ex
    if (Math.abs(denominator) < EPSILON) return
    const fx = other.a.x - edge.a.x
    const fy = other.a.y - edge.a.y
    const t = (fx * ey - fy * ex) / denominator
    const u = (fx * dy - fy * dx) / denominator
    if (u >= 0 && u <= 1) cuts.push(t)
  })
  return cuts.filter((t) => t > EPSILON && t < 1 - EPSILON)
}

const keyOf = ({ a, b }: Segment) => {
  const round = (n: number) => Math.round(n * 1e6)
  const ends = [`${round(a.x)},${round(a.y)}`, `${round(b.x)},${round(b.y)}`].sort()
  return ends.join('|')
}

const alongOf = (edge: Segment, p: Point) => {
  const dx = edge.b.x - edge.a.x
  const dy = edge.b.y - edge.a.y
  return ((p.x - edge.a.x) * dx + (p.y - edge.a.y) * dy) / (dx * dx + dy * dy)
}

const isInGap = (gaps: Segment[], p: Point) => gaps.some((gap) => distanceToSegment(gap, p) <= GAP_TOLERANCE)

export interface Partition {
  rooms: Area[]
  // The openings of the walls between rooms: where the doors are.
  gaps: Segment[]
}

// The walls of a floor made of areas: every piece of an area edge with floor on one side only,
// and, with a partition, the pieces between two rooms except where a door opens them.
export const wallsOf = (areas: Area[], partition: Partition = { rooms: [], gaps: [] }): Wall[] => {
  const isFloor = (x: number, y: number) => areas.some((area) => contains(area, x, y))
  const roomAt = (x: number, y: number) => partition.rooms.find((room) => contains(room, x, y))
  const edges = areas.flatMap((area) => edgesOf(area).map((edge) => ({ ...edge, thick: Boolean(area.points) })))
  const walls = new Map<string, Wall>()
  edges.forEach((edge) => {
    const dx = edge.b.x - edge.a.x
    const dy = edge.b.y - edge.a.y
    const length = Math.hypot(dx, dy)
    if (length < EPSILON) return
    const others = edges.filter((other) => other !== edge)
    const openings = partition.gaps
      .flatMap((gap) => [gap.a, gap.b])
      .filter((p) => distanceToSegment(edge, p) <= GAP_TOLERANCE)
      .map((p) => alongOf(edge, p))
    const cuts = [...cutsOf(edge, others), ...openings].filter((t) => t > EPSILON && t < 1 - EPSILON)
    const stops = [0, ...new Set(cuts.map((t) => Math.round(t * 1e9) / 1e9)), 1].sort((p, q) => p - q)
    for (let i = 0; i + 1 < stops.length; i++) {
      const from = { x: edge.a.x + dx * stops[i]!, y: edge.a.y + dy * stops[i]! }
      const to = { x: edge.a.x + dx * stops[i + 1]!, y: edge.a.y + dy * stops[i + 1]! }
      if (Math.hypot(to.x - from.x, to.y - from.y) < EPSILON) continue
      const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
      const normal = { x: -dy / length, y: dx / length }
      const ahead = { x: middle.x + normal.x * SIDE, y: middle.y + normal.y * SIDE }
      const behind = { x: middle.x - normal.x * SIDE, y: middle.y - normal.y * SIDE }
      const front = isFloor(ahead.x, ahead.y)
      const back = isFloor(behind.x, behind.y)
      const frontRoom = roomAt(ahead.x, ahead.y)
      const backRoom = roomAt(behind.x, behind.y)
      const divides = front && back && Boolean(frontRoom) && Boolean(backRoom) && frontRoom !== backRoom && !isInGap(partition.gaps, middle)
      if (front === back && !divides) continue
      const key = keyOf({ a: from, b: to })
      const known = walls.get(key)
      walls.set(key, {
        a: from,
        b: to,
        thick: divides || edge.thick || Boolean(known?.thick),
        divides: divides || Boolean(known?.divides),
      })
    }
  })
  return [...walls.values()]
}

// The point of the segment closest to p.
export const closestOnSegment = ({ a, b }: Segment, p: Point): Point => {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)))
  return { x: a.x + t * dx, y: a.y + t * dy }
}

export const distanceToSegment = (segment: Segment, p: Point): number => {
  const c = closestOnSegment(segment, p)
  return Math.hypot(p.x - c.x, p.y - c.y)
}

const sameAs = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y) < 1e-6

// A thick wall stops a player along its whole length, but not beyond a free end, where it is flat.
export const blocksOf = (walls: Wall[]): Block[] =>
  walls.map((wall) => {
    if (!wall.thick) return { a: wall.a, b: wall.b, half: 0 }
    const length = Math.hypot(wall.b.x - wall.a.x, wall.b.y - wall.a.y)
    const cut = Math.min(THICK_HALF, length / 2) / length
    const joined = (p: Point) => walls.some((other) => other !== wall && other.thick && (sameAs(other.a, p) || sameAs(other.b, p)))
    const from = joined(wall.a) ? 0 : cut
    const to = joined(wall.b) ? 1 : 1 - cut
    return { a: lerp(wall.a, wall.b, from), b: lerp(wall.a, wall.b, to), half: THICK_HALF }
  })

const lerp = (p: Point, q: Point, t: number): Point => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t })

// Blocks by the cells a player centre may stand in while touching them.
const REACH = 0.5

export const indexBlocks = (blocks: Block[], width: number): Map<number, Block[]> => {
  const index = new Map<number, Block[]>()
  blocks.forEach((block) => {
    const reach = REACH + block.half
    const fromX = Math.floor(Math.min(block.a.x, block.b.x) - reach)
    const toX = Math.floor(Math.max(block.a.x, block.b.x) + reach)
    const fromY = Math.floor(Math.min(block.a.y, block.b.y) - reach)
    const toY = Math.floor(Math.max(block.a.y, block.b.y) + reach)
    for (let y = Math.max(0, fromY); y <= toY; y++) {
      for (let x = Math.max(0, fromX); x <= Math.min(width - 1, toX); x++) {
        const key = y * width + x
        const cell = index.get(key)
        if (cell) cell.push(block)
        else index.set(key, [block])
      }
    }
  })
  return index
}

// Areas by the cells their bounding box covers.
export const indexAreas = (areas: Area[], width: number): Map<number, Area[]> => {
  const index = new Map<number, Area[]>()
  areas.forEach((area) => {
    for (let y = Math.max(0, Math.floor(area.y)); y <= Math.floor(area.y + area.height); y++) {
      for (let x = Math.max(0, Math.floor(area.x)); x <= Math.min(width - 1, Math.floor(area.x + area.width)); x++) {
        const key = y * width + x
        const cell = index.get(key)
        if (cell) cell.push(area)
        else index.set(key, [area])
      }
    }
  })
  return index
}
