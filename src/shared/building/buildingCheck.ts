import { PLAYER_RADIUS } from '../core/config'
import { SETTING_CHOICES } from '../core/settings'
import type { Point } from '../core/types'
import { budgetOf, canReach, worth } from '../rules/taskDifficulty'
import { collides } from '../space/movement'
import { findPath } from '../space/path'
import { compile, fromJson, withBuilding } from './building'
import { type BuildingJson, type PlaceJson, WALL_SKINS } from './buildingSchema'
import { isBlocked } from './decor'
import { isWall } from './map'

const ICON_PREFIX = 'data:image/svg+xml'

const SPAWN_CLEARANCE = 2 + PLAYER_RADIUS

const references = (json: BuildingJson): PlaceJson[] => [
  ...json.templates.flatMap((template) => template.stations),
  ...json.passages.flat(),
  ...json.sabotage.lights,
  ...json.sabotage.boiler,
  ...(json.sabotage.communications ?? []),
]

const structure = (json: BuildingJson): string[] => {
  const issues: string[] = []
  if (!json.rooms[json.spawnRoom]) issues.push(`Unknown spawn room "${json.spawnRoom}"`)
  if (!json.icon?.startsWith(ICON_PREFIX)) issues.push('The icon must be an embedded SVG data URI')
  if (!WALL_SKINS.includes(json.wallSkin)) issues.push(`Unknown wall skin "${json.wallSkin}"`)
  const unknown = new Set(
    references(json)
      .filter(({ room }) => !json.rooms[room])
      .map(({ room }) => room),
  )
  unknown.forEach((room) => issues.push(`A station or vent points at the unknown room "${room}"`))
  const worths = json.templates.filter(({ kind }) => kind !== 'candelabra').map(worth)
  SETTING_CHOICES.taskCount
    .filter((count) => !canReach(worths, budgetOf(count)))
    .forEach((count) => issues.push(`The tasks cannot add up to exactly ${budgetOf(count)} points, the workload of ${count}`))
  return issues
}

const cells = (width: number, height: number): Point[] =>
  Array.from({ length: width * height }, (_, i) => ({ x: i % width, y: Math.floor(i / width) }))

const list = (label: string, points: Point[]): string[] =>
  points.length
    ? [
        `${label}: ${points
          .slice(0, 6)
          .map(({ x, y }) => `(${x},${y})`)
          .join(' ')}${points.length > 6 ? ' …' : ''}`,
      ]
    : []

// What makes a building playable: everything reachable, every spot free, a wall all around.
export const checkBuilding = (json: BuildingJson): string[] => {
  const broken = structure(json)
  if (broken.length) return broken
  const building = compile(fromJson(json))
  return withBuilding(building, () => {
    const floor = cells(building.width, building.height).filter(({ x, y }) => !isWall(x, y))
    const inRoom = ({ x, y }: Point) =>
      Object.values(building.rooms).some((r) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height)
    const stations = building.templates.flatMap((template) => template.stations)
    const destinations = [...stations, ...Object.values(building.sabotage).flat(), ...building.vents]
    const fronts = stations.map(({ x, y, room }) => ({
      x,
      y: y > building.rooms[room]!.y + building.rooms[room]!.height / 2 ? y - 1 : y + 1,
    }))
    const doorways = floor
      .filter((cell) => !inRoom(cell))
      .flatMap(({ x, y }) => [
        { x: x + 1, y },
        { x: x - 1, y },
        { x, y: y + 1 },
        { x, y: y - 1 },
      ])
      .filter(({ x, y }) => !isWall(x, y))
    return [
      ...list(
        'Walls missing around the floor',
        floor.filter(({ x, y }) => x === 0 || y === 0 || x === building.width - 1 || y === building.height - 1),
      ),
      ...list(
        'Free cells that cannot be reached from the spawn',
        floor.filter(({ x, y }) => !isBlocked(x, y)).filter((cell) => !findPath(building.spawn, cell).length),
      ),
      ...list(
        'Stations, sabotage points or vents on a blocked cell',
        destinations.filter(({ x, y }) => collides(x, y)),
      ),
      ...list(
        'Blocked cell in front of a station',
        fronts.filter(({ x, y }) => isBlocked(x, y)),
      ),
      ...list(
        'Blocked cell around the spawn',
        floor.filter(
          ({ x, y }) => Math.hypot(x + 0.5 - building.spawn.x, y + 0.5 - building.spawn.y) <= SPAWN_CLEARANCE && isBlocked(x, y),
        ),
      ),
      ...list(
        'Blocked doorway',
        doorways.filter(({ x, y }) => isBlocked(x, y)),
      ),
    ]
  })
}
