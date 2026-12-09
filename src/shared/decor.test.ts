import { afterAll, describe, expect, it } from 'vitest'
import { BUILDING_IDS, useBuilding } from './building'
import { PLAYER_RADIUS } from './config'
import { isBlocked } from './decor'
import { isWall, mapHeight, mapWidth, rooms, spawn } from './map'
import { collides } from './movement'
import { findPath } from './path'
import { sabotageStations } from './sabotage'
import { templates } from './tasks'
import { vents } from './vents'

const floor = () =>
  Array.from({ length: mapWidth() * mapHeight() }, (_, i) => ({
    x: i % mapWidth(),
    y: Math.floor(i / mapWidth()),
  })).filter(({ x, y }) => !isWall(x, y))

const inRoom = (x: number, y: number) =>
  Object.values(rooms()).some((r) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height)

afterAll(() => useBuilding('manor'))

describe.each(BUILDING_IDS)('decor of %s', (id) => {
  const select = () => useBuilding(id)

  it('leaves every free cell reachable from the spawn', () => {
    select()
    const cut = floor()
      .filter(({ x, y }) => !isBlocked(x, y))
      .filter((cell) => !findPath(spawn(), cell).length)
    expect(cut).toEqual([])
  })

  it('keeps every destination free', () => {
    select()
    const destinations = [
      ...templates().flatMap((template) => template.stations),
      ...(['lights', 'boiler'] as const).flatMap(sabotageStations),
      ...vents(),
    ]
    expect(destinations.filter(({ x, y }) => collides(x, y))).toEqual([])
  })

  it('keeps the cell in front of every station free', () => {
    select()
    const stations = templates().flatMap((template) => template.stations)
    const fronts = stations.map(({ x, y, room }) => ({
      x,
      y: y > rooms()[room].y + rooms()[room].height / 2 ? y - 1 : y + 1,
    }))
    expect(fronts.filter(({ x, y }) => isBlocked(x, y))).toEqual([])
  })

  it('keeps the spawn circle free', () => {
    select()
    const { x: sx, y: sy } = spawn()
    const near = floor().filter(({ x, y }) => Math.hypot(x + 0.5 - sx, y + 0.5 - sy) <= 2 + PLAYER_RADIUS)
    expect(near.filter(({ x, y }) => isBlocked(x, y))).toEqual([])
  })

  it('keeps doorways clear', () => {
    select()
    const doorways = floor()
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
})

describe('manor dining room', () => {
  it('leaves two free rows between the dining table and the fireplace', () => {
    useBuilding('manor')
    const lane = [19, 20, 21, 22, 23, 24].flatMap((x) => [{ x, y: 23 }, { x, y: 24 }])
    expect(lane.filter(({ x, y }) => isBlocked(x, y))).toEqual([])
  })
})

describe.each(BUILDING_IDS)('map of %s', (id) => {
  it('keeps a wall row around the floor', () => {
    useBuilding(id)
    const edge = floor().filter(
      ({ x, y }) => x === 0 || y === 0 || x === mapWidth() - 1 || y === mapHeight() - 1,
    )
    expect(edge).toEqual([])
  })
})
