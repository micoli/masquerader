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
export const PATH_STEP = 0.5

const UNKNOWN = 0
const FREE = 1
const BLOCKED = 2

const UNVISITED = -2
const ROOT = -1

interface Grid {
  columns: number
  rows: number
  // What a node is worth, worked out the first time a search looks at it: a collision test is the costly part.
  blocked: Uint8Array
  building: Building
  shut: Shut
}

// A building never changes once compiled, and a shut set is reused while its doors stay shut.
const grids = new WeakMap<Building, WeakMap<Shut, Grid>>()

const gridOf = (building: Building, shut: Shut): Grid => {
  const known = grids.get(building)?.get(shut)
  if (known) return known
  const columns = Math.round(building.width / PATH_STEP) + 1
  const rows = Math.round(building.height / PATH_STEP) + 1
  const grid = { columns, rows, blocked: new Uint8Array(columns * rows), building, shut }
  const shuts = grids.get(building) ?? new WeakMap<Shut, Grid>()
  shuts.set(shut, grid)
  grids.set(building, shuts)
  return grid
}

const isBlocked = ({ blocked, building, shut, columns }: Grid, index: number): boolean => {
  const known = blocked[index]
  if (known !== UNKNOWN) return known === BLOCKED
  const result = collides(building, (index % columns) * PATH_STEP, Math.floor(index / columns) * PATH_STEP, shut)
  blocked[index] = result ? BLOCKED : FREE
  return result
}

const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value))

const nodeOf = ({ columns, rows }: Grid, { x, y }: Point): Point => ({
  x: clamp(Math.round(x / PATH_STEP), columns - 1),
  y: clamp(Math.round(y / PATH_STEP), rows - 1),
})

const pointOf = (columns: number, index: number): Point => ({
  x: (index % columns) * PATH_STEP,
  y: Math.floor(index / columns) * PATH_STEP,
})

// Every node that reaches the goal, with the next one towards it; stops as soon as stopAt is reached.
const flood = (grid: Grid, goal: Point, stopAt?: number) => {
  const { columns, rows } = grid
  const parents = new Int32Array(columns * rows).fill(UNVISITED)
  const queue = new Int32Array(columns * rows)
  const end = goal.y * columns + goal.x
  parents[end] = ROOT
  queue[0] = end
  let tail = 1
  for (let head = 0; head < tail; head++) {
    const node = queue[head]!
    const x = node % columns
    const y = (node - x) / columns
    for (const offset of NEIGHBOURS) {
      const nx = x + offset.x
      const ny = y + offset.y
      if (nx < 0 || ny < 0 || nx >= columns || ny >= rows) continue
      const next = ny * columns + nx
      if (parents[next] !== UNVISITED || isBlocked(grid, next)) continue
      parents[next] = node
      queue[tail++] = next
      if (next === stopAt) return parents
    }
  }
  return parents
}

export const reachableFrom = (building: Building, from: Point, shut = NOTHING_SHUT): ((point: Point) => boolean) => {
  const grid = gridOf(building, shut)
  const start = nodeOf(grid, from)
  const parents = flood(grid, start)
  return (point) => {
    const node = nodeOf(grid, point)
    return parents[node.y * grid.columns + node.x] !== UNVISITED
  }
}

// Points to walk through, in order; empty when the goal cannot be reached.
export const findPath = (building: Building, from: Point, goal: Point, shut = NOTHING_SHUT): Point[] => {
  const grid = gridOf(building, shut)
  const { columns, rows } = grid
  const start = nodeOf(grid, from)
  const startIndex = start.y * columns + start.x
  const startBlocked = isBlocked(grid, startIndex)
  const end = nodeOf(grid, goal)
  const parents = flood(grid, end, startBlocked ? undefined : startIndex)
  // Next to a wall, the closest node may be out of reach: enter through the closest one around.
  const distance = (index: number) => Math.hypot(pointOf(columns, index).x - from.x, pointOf(columns, index).y - from.y)
  const around = () =>
    [-2, -1, 0, 1, 2]
      .flatMap((dy) => [-2, -1, 0, 1, 2].map((dx) => ({ x: start.x + dx, y: start.y + dy })))
      .filter(({ x, y }) => x >= 0 && y >= 0 && x < columns && y < rows)
      .map(({ x, y }) => y * columns + x)
      .filter((index) => parents[index] !== UNVISITED)
      .sort((a, b) => distance(a) - distance(b))[0]
  const entry = startBlocked ? around() : startIndex
  if (entry === undefined || parents[entry] === UNVISITED) return []
  const path: Point[] = []
  for (let node = entry; node !== ROOT; node = parents[node]!) path.push(pointOf(columns, node))
  return path
}
