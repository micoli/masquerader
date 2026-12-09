import { describe, expect, it } from 'vitest'
import { PLAYER_RADIUS } from './config'
import { isBlocked } from './decor'
import { isWall, MAP_HEIGHT, MAP_WIDTH, ROOMS, SPAWN } from './map'
import { collides } from './movement'
import { findPath } from './path'
import { SABOTAGE_STATIONS } from './sabotage'
import { TEMPLATES } from './tasks'
import { VENTS } from './vents'

const floor = Array.from({ length: MAP_WIDTH * MAP_HEIGHT }, (_, i) => ({
  x: i % MAP_WIDTH,
  y: Math.floor(i / MAP_WIDTH),
})).filter(({ x, y }) => !isWall(x, y))

const inRoom = (x: number, y: number) =>
  Object.values(ROOMS).some((r) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height)

describe('decor', () => {
  it('leaves every free cell reachable from the spawn', () => {
    const cut = floor
      .filter(({ x, y }) => !isBlocked(x, y))
      .filter((cell) => !findPath(SPAWN, cell).length)
    expect(cut).toEqual([])
  })

  it('keeps every destination free', () => {
    const destinations = [
      ...TEMPLATES.flatMap((template) => template.stations),
      ...Object.values(SABOTAGE_STATIONS).flat(),
      ...VENTS,
    ]
    expect(destinations.filter(({ x, y }) => collides(x, y))).toEqual([])
  })

  it('keeps the spawn circle free', () => {
    const near = floor.filter(({ x, y }) => Math.hypot(x + 0.5 - SPAWN.x, y + 0.5 - SPAWN.y) <= 2 + PLAYER_RADIUS)
    expect(near.filter(({ x, y }) => isBlocked(x, y))).toEqual([])
  })

  it('keeps doorways clear', () => {
    const doorways = floor
      .filter(({ x, y }) => !inRoom(x, y))
      .flatMap(({ x, y }) => [
        { x: x + 1, y },
        { x: x - 1, y },
        { x, y: y + 1 },
        { x, y: y - 1 },
      ])
      .filter(({ x, y }) => !isWall(x, y))
    expect(doorways.filter(({ x, y }) => isBlocked(x, y))).toEqual([])
  })

  it('leaves two free rows between the dining table and the fireplace', () => {
    const lane = [19, 20, 21, 22, 23, 24].flatMap((x) => [{ x, y: 23 }, { x, y: 24 }])
    expect(lane.filter(({ x, y }) => isBlocked(x, y))).toEqual([])
  })
})
