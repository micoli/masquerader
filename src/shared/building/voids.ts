import type { Point } from '../core/types'
import type { Area } from './furnish'
import { contains, insidePolygon } from './geometry'
import { distanceToSegment, type Wall } from './walls'

// A stretch without floor that walls close in: `outline` around it, `islands` the floor standing inside.
export interface Void {
  outline: Point[]
  islands: Point[][]
}

const EPSILON = 1e-6
const SIDE = 0.01
const TURN = Math.PI * 2

const keyOf = ({ x, y }: Point) => `${Math.round(x * 1e6)},${Math.round(y * 1e6)}`

const areaTwice = (loop: Point[]) =>
  loop.reduce((sum, a, i) => {
    const b = loop[(i + 1) % loop.length]!
    return sum + a.x * b.y - b.x * a.y
  }, 0)

// Every face of the drawing made by the walls: counterclockwise around bounded ones, clockwise around a group of walls.
const facesOf = (walls: Wall[]): Point[][] => {
  // Walls meeting at a vertex may disagree on it by a rounding error, which would turn the face back on itself.
  const vertices = new Map<string, Point>()
  const snap = (p: Point) => vertices.get(keyOf(p)) ?? vertices.set(keyOf(p), p).get(keyOf(p))!
  const segments = walls.map(({ a, b }) => [snap(a), snap(b)] as const)
  const neighbours = new Map<string, Point[]>()
  const link = (from: Point, to: Point) => neighbours.set(keyOf(from), [...(neighbours.get(keyOf(from)) ?? []), to])
  segments.forEach(([a, b]) => {
    link(a, b)
    link(b, a)
  })
  const angle = (from: Point, to: Point) => Math.atan2(to.y - from.y, to.x - from.x)
  // The first wall clockwise from the one just followed, so that the face stays on the left.
  const after = (from: Point, at: Point): Point => {
    const back = angle(at, from)
    const turn = (to: Point) => (back - angle(at, to) + TURN) % TURN || TURN
    return neighbours.get(keyOf(at))!.reduce((best, to) => (turn(to) < turn(best) ? to : best))
  }
  const walked = new Set<string>()
  const faces: Point[][] = []
  segments
    .flatMap(([a, b]) => [
      [a, b],
      [b, a],
    ])
    .forEach(([start, next]) => {
      let from = start
      let to = next
      const face: Point[] = []
      while (!walked.has(`${keyOf(from)}>${keyOf(to)}`)) {
        walked.add(`${keyOf(from)}>${keyOf(to)}`)
        face.push(from)
        const onwards = after(from, to)
        from = to
        to = onwards
      }
      if (face.length) faces.push(face)
    })
  return faces
}

const middleOfFirst = ([a, b]: Point[]): Point => ({ x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 })

const strictlyInside = (loop: Point[], p: Point) =>
  insidePolygon(loop, p.x, p.y) && loop.every((a, i) => distanceToSegment({ a, b: loop[(i + 1) % loop.length]! }, p) > EPSILON)

const isFloorLeft = (areas: Area[], face: Point[]) => {
  const [a, b] = face as [Point, Point]
  const length = Math.hypot(b.x - a.x, b.y - a.y)
  const middle = middleOfFirst(face)
  const x = middle.x - ((b.y - a.y) / length) * SIDE
  const y = middle.y + ((b.x - a.x) / length) * SIDE
  return areas.some((area) => contains(area, x, y))
}

export const voidsOf = (walls: Wall[], areas: Area[]): Void[] => {
  const faces = facesOf(walls.filter(({ divides }) => !divides))
  const voids: Void[] = faces
    .filter((face) => areaTwice(face) > EPSILON && !isFloorLeft(areas, face))
    .map((outline) => ({ outline, islands: [] }))
    .sort((a, b) => areaTwice(a.outline) - areaTwice(b.outline))
  faces
    .filter((face) => areaTwice(face) < -EPSILON)
    .forEach((island) => voids.find(({ outline }) => strictlyInside(outline, middleOfFirst(island)))?.islands.push(island))
  return voids
}
