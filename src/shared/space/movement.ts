import type { Building } from '../building/building'
import { isShut, NOTHING_SHUT, type Shut } from '../building/doors'
import { contains } from '../building/geometry'
import { closestOnSegment } from '../building/walls'
import { PLAYER_RADIUS } from '../core/config'
import type { Point } from '../core/types'

const EPSILON = 1e-6

const nearestOn = (square: Point, p: Point): Point => ({
  x: Math.max(square.x, Math.min(p.x, square.x + 1)),
  y: Math.max(square.y, Math.min(p.y, square.y + 1)),
})

interface Push {
  x: number
  y: number
  depth: number
}

const cellsAround = ({ x, y }: Point): Point[] => {
  const cells: Point[] = []
  for (let cy = Math.floor(y - PLAYER_RADIUS); cy <= Math.floor(y + PLAYER_RADIUS); cy++) {
    for (let cx = Math.floor(x - PLAYER_RADIUS); cx <= Math.floor(x + PLAYER_RADIUS); cx++) cells.push({ x: cx, y: cy })
  }
  return cells
}

const inGrid = ({ width }: Building, x: number, y: number) => x >= 0 && x < width && y >= 0

const isFloor = (building: Building, { x, y }: Point) =>
  inGrid(building, Math.floor(x), Math.floor(y)) &&
  (building.areaIndex.get(Math.floor(y) * building.width + Math.floor(x)) ?? []).some((area) => contains(area, x, y))

// The unit squares near p that stop a player: furniture and shut doors.
const solidAround = (building: Building, p: Point, shut: Shut): Set<Point> => {
  const squares = new Set<Point>()
  for (const cell of cellsAround(p)) {
    if (!inGrid(building, cell.x, cell.y)) continue
    building.solidIndex.get(cell.y * building.width + cell.x)?.forEach((square) => squares.add(square))
    if (isShut(building, shut, cell.x, cell.y)) squares.add(cell)
  }
  return squares
}

// What the circle of a player at p overlaps, and how to leave it; null when p is deep inside a solid.
const pushes = (building: Building, p: Point, shut: Shut): Push[] | null => {
  const found: Push[] = []
  const away = (from: Point, margin = 0) => {
    const dx = p.x - from.x
    const dy = p.y - from.y
    const gap = Math.hypot(dx, dy)
    const reach = PLAYER_RADIUS + margin
    if (gap >= reach - EPSILON) return true
    if (gap < EPSILON) return false
    found.push({ x: dx / gap, y: dy / gap, depth: reach - gap })
    return true
  }
  const walls = inGrid(building, Math.floor(p.x), Math.floor(p.y))
    ? building.wallIndex.get(Math.floor(p.y) * building.width + Math.floor(p.x))
    : []
  for (const wall of walls ?? []) {
    if (!away(closestOnSegment(wall, p), wall.half)) return null
  }
  for (const square of solidAround(building, p, shut)) {
    if (!away(nearestOn(square, p))) return null
  }
  return found
}

export const collides = (building: Building, x: number, y: number, shut = NOTHING_SHUT): boolean => {
  const p = { x, y }
  if (!isFloor(building, p)) return true
  const found = pushes(building, p, shut)
  return !found || found.length > 0
}

export const caughtIn = (building: Building, position: Point, shut: Shut): boolean =>
  cellsAround(position).some((cell) => {
    if (!inGrid(building, cell.x, cell.y)) return false
    if (!isShut(building, shut, cell.x, cell.y)) return false
    const nearest = nearestOn(cell, position)
    return Math.hypot(position.x - nearest.x, position.y - nearest.y) < PLAYER_RADIUS - EPSILON
  })

const SLIDE_ROUNDS = 5

// The circle pushed out of what it overlaps, or null when it cannot be.
const slide = (building: Building, from: Point, shut: Shut): Point | null => {
  let p = from
  for (let round = 0; round < SLIDE_ROUNDS; round++) {
    const found = pushes(building, p, shut)
    if (!found) return null
    if (!found.length) return p
    p = found.reduce((next, push) => ({ x: next.x + push.x * (push.depth + EPSILON), y: next.y + push.y * (push.depth + EPSILON) }), p)
  }
  return collides(building, p.x, p.y, shut) ? null : p
}

export const move = (building: Building, { x, y }: Point, dx: number, dy: number, shut = NOTHING_SHUT): Point => {
  if (!collides(building, x + dx, y + dy, shut)) return { x: x + dx, y: y + dy }
  const slid = slide(building, { x: x + dx, y: y + dy }, shut)
  if (slid && isFloor(building, slid) && Math.hypot(slid.x - x, slid.y - y) <= Math.hypot(dx, dy) + EPSILON) return slid
  const nextX = collides(building, x + dx, y, shut) ? x : x + dx
  const nextY = collides(building, nextX, y + dy, shut) ? y : y + dy
  return { x: nextX, y: nextY }
}

export const float = ({ width, height }: Building, { x, y }: Point, dx: number, dy: number): Point => ({
  x: Math.min(width, Math.max(0, x + dx)),
  y: Math.min(height, Math.max(0, y + dy)),
})
