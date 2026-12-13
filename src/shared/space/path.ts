import type { Building } from '../building/building'
import { isBlocked } from '../building/decor'
import { isShut, NOTHING_SHUT } from '../building/doors'
import type { Point } from '../core/types'

const NEIGHBOURS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
]

const cellOf = ({ x, y }: Point): Point => ({ x: Math.floor(x), y: Math.floor(y) })

// Cell centres to walk through, in order; empty when the goal cannot be reached.
export const findPath = (building: Building, from: Point, goal: Point, shut = NOTHING_SHUT): Point[] => {
  const indexOf = ({ x, y }: Point) => y * building.width + x
  const start = cellOf(from)
  const end = cellOf(goal)
  const parents = new Map<number, Point | null>([[indexOf(end), null]])
  const queue = [end]
  for (const cell of queue) {
    for (const offset of NEIGHBOURS) {
      const next = { x: cell.x + offset.x, y: cell.y + offset.y }
      if (isBlocked(building, next.x, next.y) || isShut(building, shut, next.x, next.y) || parents.has(indexOf(next))) continue
      parents.set(indexOf(next), cell)
      queue.push(next)
    }
  }
  if (!parents.has(indexOf(start))) return []
  const path: Point[] = []
  for (let cell: Point | null = start; cell; cell = parents.get(indexOf(cell))!) {
    path.push({ x: cell.x + 0.5, y: cell.y + 0.5 })
  }
  return path
}
