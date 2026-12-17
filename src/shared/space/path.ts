import type { Building } from '../building/building'
import { NOTHING_SHUT, type Shut } from '../building/doors'
import type { Point } from '../core/types'
import { collides } from './movement'

const NEIGHBOURS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
]

// Half a cell apart: between two thick walls, only the middle of a two-cell passage is free, off every cell centre.
const STEP = 0.5

const nodeOf = ({ x, y }: Point): Point => ({ x: Math.round(x / STEP), y: Math.round(y / STEP) })

const pointOf = ({ x, y }: Point): Point => ({ x: x * STEP, y: y * STEP })

// Every node that reaches the goal, with the next one towards it.
const flood = (building: Building, goal: Point, shut: Shut, stopAt?: Point) => {
  const columns = building.width / STEP + 1
  const indexOf = ({ x, y }: Point) => y * columns + x
  const end = nodeOf(goal)
  const parents = new Map<number, Point | null>([[indexOf(end), null]])
  const queue = [end]
  for (const node of queue) {
    for (const offset of NEIGHBOURS) {
      const next = { x: node.x + offset.x, y: node.y + offset.y }
      if (parents.has(indexOf(next))) continue
      const { x, y } = pointOf(next)
      if (collides(building, x, y, shut)) continue
      parents.set(indexOf(next), node)
      queue.push(next)
      if (stopAt && next.x === stopAt.x && next.y === stopAt.y) return { parents, indexOf }
    }
  }
  return { parents, indexOf }
}

export const reachableFrom = (building: Building, from: Point, shut = NOTHING_SHUT): ((point: Point) => boolean) => {
  const { parents, indexOf } = flood(building, from, shut)
  return (point) => parents.has(indexOf(nodeOf(point)))
}

// Points to walk through, in order; empty when the goal cannot be reached.
export const findPath = (building: Building, from: Point, goal: Point, shut = NOTHING_SHUT): Point[] => {
  const start = nodeOf(from)
  const origin = pointOf(start)
  const { parents, indexOf } = flood(building, goal, shut, collides(building, origin.x, origin.y, shut) ? undefined : start)
  // Next to a wall, the closest node may be out of reach: enter through the closest one around.
  const distance = (node: Point) => Math.hypot(pointOf(node).x - from.x, pointOf(node).y - from.y)
  const around = () =>
    [-2, -1, 0, 1, 2]
      .flatMap((dy) => [-2, -1, 0, 1, 2].map((dx) => ({ x: start.x + dx, y: start.y + dy })))
      .filter((node) => parents.has(indexOf(node)))
      .sort((a, b) => distance(a) - distance(b))[0]
  const entry = collides(building, origin.x, origin.y, shut) ? around() : start
  if (!entry || !parents.has(indexOf(entry))) return []
  const path: Point[] = []
  for (let node: Point | null = entry; node; node = parents.get(indexOf(node))!) path.push(pointOf(node))
  return path
}
