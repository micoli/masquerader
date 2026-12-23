import { PLAYER_RADIUS, PLAYER_SPEED, TENTACLE_REACH } from '../core/config'
import { SETTING_CHOICES } from '../core/settings'
import type { Point } from '../core/types'
import { UNIVERSE_KINDS } from '../monsters/monsters'
import { budgetOf, canReach, worth } from '../rules/taskDifficulty'
import { isDecorative, isFitFor } from '../rules/taskKinds'
import { collides, move } from '../space/movement'
import { PATH_STEP, reachableFrom } from '../space/path'
import { type Building, compile, fromJson, isWall } from './building'
import { type BuildingJson, CAMERA_SWEEPS, FLOOR_TEXTURES, type PlaceJson, UNIVERSES, WALL_SKINS } from './buildingSchema'
import { isCellBlocked, isCovered } from './decor'
import { doorsOf, shutBy } from './doors'
import { frontOf } from './furnish'
import { areaOf, cellIn, cellsOf, contains, isPolygonJson, polygonProblems } from './geometry'
import { isModelFit } from './modelUniverses'
import { closestOnSegment, distanceToSegment, edgesOf, THICK_HALF } from './walls'

const ELDER_SIGNS = 3
const BEACONS = 2

const ICON_PREFIX = 'data:image/svg+xml'

const SPAWN_CLEARANCE = 2 + PLAYER_RADIUS

// Where a player stands to use each station, vent and sabotage point, with the cell of the fixture itself.
const standing = (json: BuildingJson): { at: Point; cell: Point }[] => {
  const station = ({ x, y, turn }: PlaceJson) => {
    const front = frontOf(turn)
    return { at: { x: x + 0.5 + front.x, y: y + 0.5 + front.y }, cell: { x, y } }
  }
  return [
    ...json.templates.flatMap((template) => template.stations.map(station)),
    ...json.passages.flat().map(({ x, y }) => ({ at: { x: x + 0.5, y: y + 0.5 }, cell: { x, y } })),
    ...[...json.sabotage.lights, ...json.sabotage.boiler, ...(json.sabotage.communications ?? [])].map(station),
    ...(json.elderSigns ?? []).map(station),
    ...(json.beacons ?? []).map(station),
    ...(json.screens ?? []).map(station),
    ...(json.monsters ?? []).map(({ x, y }) => ({ at: { x: x + 0.5, y: y + 0.5 }, cell: { x, y } })),
  ]
}

// Doors set on a slanted side are rounded to a hundredth.
const DOOR_TOLERANCE = 0.01

const structure = (json: BuildingJson): string[] => {
  const issues: string[] = []
  if (!json.rooms[json.spawnRoom]) issues.push(`Unknown spawn room "${json.spawnRoom}"`)
  if (!json.icon?.startsWith(ICON_PREFIX)) issues.push('The icon must be an embedded SVG data URI')
  if (!UNIVERSES.includes(json.universe)) issues.push(`Unknown universe "${json.universe}"`)
  if (!WALL_SKINS.includes(json.wallSkin)) issues.push(`Unknown wall skin "${json.wallSkin}"`)
  if (
    json.players &&
    !(
      Number.isInteger(json.players.min) &&
      Number.isInteger(json.players.max) &&
      json.players.min >= 1 &&
      json.players.min <= json.players.max
    )
  )
    issues.push('The recommended players must be whole numbers with 1 <= min <= max')
  const rooms = Object.values(json.rooms).map(areaOf)
  const outside = standing(json)
    .filter(({ at }) => !rooms.some((area) => contains(area, at.x, at.y)))
    .map(({ cell }) => cell)
  if (outside.length)
    issues.push(`Stations, vents or sabotage points outside every room: ${outside.map(({ x, y }) => `(${x},${y})`).join(' ')}`)
  const shapes = [
    ...Object.entries(json.rooms).map(([name, shape]) => ({ label: `Room "${name}"`, shape })),
    ...json.corridors.map((shape, index) => ({ label: `Corridor ${index + 1}`, shape })),
  ]
  shapes.forEach(({ label, shape }) => {
    if (shape.floor && !FLOOR_TEXTURES.includes(shape.floor)) issues.push(`${label} has an unknown floor texture "${shape.floor}"`)
    if (shape.walls && !WALL_SKINS.includes(shape.walls)) issues.push(`${label} has an unknown wall skin "${shape.walls}"`)
    if (!isPolygonJson(shape)) return
    const problems = polygonProblems(shape.points.map(([x, y]) => ({ x, y })))
    problems.forEach((problem) => issues.push(`${label} ${problem}`))
  })
  const roomCells = Object.entries(json.rooms).map(([name, shape]) => ({
    name,
    cells: new Set(cellsOf(areaOf(shape)).map(({ x, y }) => `${x},${y}`)),
  }))
  roomCells.forEach((room, i) =>
    roomCells.slice(i + 1).forEach((other) => {
      if ([...room.cells].some((cell) => other.cells.has(cell))) issues.push(`Rooms "${room.name}" and "${other.name}" overlap`)
    }),
  )
  const signs = json.elderSigns ?? []
  if (json.universe === 'horror' && signs.length !== ELDER_SIGNS)
    issues.push(`A horror building needs ${ELDER_SIGNS} elder signs, not ${signs.length}`)
  if (json.universe !== 'horror' && signs.length) issues.push('Only a horror building has elder signs')
  const beacons = json.beacons ?? []
  if (json.universe === 'science-fiction' && beacons.length !== BEACONS)
    issues.push(`A science-fiction building needs ${BEACONS} beacons, not ${beacons.length}`)
  if (json.universe !== 'science-fiction' && beacons.length) issues.push('Only a science-fiction building has beacons')
  const spawns = json.monsters ?? []
  const kinds = UNIVERSE_KINDS[json.universe] ?? []
  kinds
    .filter((kind) => !spawns.some((spawn) => spawn.kind === kind))
    .forEach((kind) => issues.push(`This building needs a spawn point for a ${kind}`))
  if (spawns.some((spawn) => !kinds.includes(spawn.kind))) issues.push('A monster spawn point does not belong to this universe')
  const signRooms = signs.map(({ x, y, turn }) => {
    const front = frontOf(turn)
    return Object.entries(json.rooms).find(([, shape]) => contains(areaOf(shape), x + 0.5 + front.x, y + 0.5 + front.y))?.[0]
  })
  if (new Set(signRooms).size !== signRooms.length) issues.push('Two elder signs stand in the same room')
  const cameras = json.cameras ?? []
  const screens = json.screens ?? []
  if (cameras.length && !screens.length) issues.push('Cameras need a screen to be watched at')
  if (screens.length && !cameras.length) issues.push('A screen needs a camera to watch')
  if (new Set(cameras.map(({ index }) => index)).size !== cameras.length) issues.push('Two cameras have the same index')
  cameras.forEach(({ room, sweep, index }) => {
    if (!json.rooms[room]) issues.push(`Camera ${index} hangs in the unknown room "${room}"`)
    if (!CAMERA_SWEEPS.includes(sweep)) issues.push(`Camera ${index} must sweep ${CAMERA_SWEEPS.join(', ')} degrees`)
  })
  const doored = new Set((json.doors ?? []).map(({ room }) => room))
  if (Object.keys(json.rooms).length > 1)
    Object.keys(json.rooms)
      .filter((name) => !doored.has(name))
      .forEach((name) => issues.push(`Room "${name}" has no door`))
  ;(json.doors ?? []).forEach(({ room, from, to }) => {
    const shape = json.rooms[room]
    if (!shape) return void issues.push(`A door points at the unknown room "${room}"`)
    const [a, b] = [from, to].map(([x, y]) => ({ x, y }))
    if (Math.hypot(a!.x - b!.x, a!.y - b!.y) < 1) return void issues.push(`A door of "${room}" is shorter than a cell`)
    const onOutline = edgesOf(areaOf(shape)).some(
      (edge) => distanceToSegment(edge, a!) <= DOOR_TOLERANCE && distanceToSegment(edge, b!) <= DOOR_TOLERANCE,
    )
    if (!onOutline) issues.push(`A door of "${room}" must lie along one side of the room`)
  })
  json.templates
    .filter(({ kind }) => !isFitFor(kind, json.universe))
    .forEach(({ kind }) => issues.push(`The task "${kind}" does not belong to the ${json.universe} universe`))
  ;(json.furnishings ?? [])
    .filter(({ model }) => !isModelFit(model, json.universe))
    .forEach(({ model }) => issues.push(`The model "${model}" does not belong to the ${json.universe} universe`))
  const worths = json.templates.filter(({ kind }) => !isDecorative(kind)).map(worth)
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

const inWall = ({ walls }: Building, p: Point) =>
  walls.some((wall) => {
    const nearest = closestOnSegment(wall, p)
    return Math.hypot(p.x - nearest.x, p.y - nearest.y) <= (wall.thick ? THICK_HALF : 0)
  })

// Rooms whose shut doors still let a player walk into another room.
const unsealed = (building: Building, floor: Point[]): string[] => {
  const free = floor.map(({ x, y }) => ({ x: x + 0.5, y: y + 0.5 })).filter(({ x, y }) => !collides(building, x, y))
  const rooms = Object.entries(building.rooms)
  return rooms
    .filter(([name, area]) => {
      const inside = free.find(({ x, y }) => contains(area, x, y))
      if (!inside) return false
      const reachable = reachableFrom(building, inside, shutBy(name, building))
      return free.some((spot) => rooms.some(([other, room]) => other !== name && contains(room, spot.x, spot.y)) && reachable(spot))
    })
    .map(([name]) => name)
}

const STRIDE = PLAYER_SPEED / 30
const MAX_STRIDES = 20

const canWalk = (building: Building, from: Point, to: Point): boolean => {
  let at = from
  for (let i = 0; i < MAX_STRIDES; i++) {
    const left = Math.hypot(to.x - at.x, to.y - at.y)
    if (left < STRIDE) return true
    const share = STRIDE / left
    at = move(building, at, (to.x - at.x) * share, (to.y - at.y) * share)
  }
  return false
}

// Steps of a path between two free points that catch on a corner, where a bot would push for ever.
export const snags = (building: Building): Point[] => {
  const nodes = cells(building.width / PATH_STEP, building.height / PATH_STEP)
    .map(({ x, y }) => ({ x: x * PATH_STEP, y: y * PATH_STEP }))
    .filter(({ x, y }) => !collides(building, x, y))
  return nodes.filter((from) =>
    [
      { x: from.x + PATH_STEP, y: from.y },
      { x: from.x - PATH_STEP, y: from.y },
      { x: from.x, y: from.y + PATH_STEP },
      { x: from.x, y: from.y - PATH_STEP },
    ].some((to) => !collides(building, to.x, to.y) && !canWalk(building, from, to)),
  )
}

// What makes a building playable: everything reachable, every spot free, a wall all around.
export const checkBuilding = (json: BuildingJson): string[] => {
  const broken = structure(json)
  if (broken.length) return broken
  const building = compile(fromJson(json))
  const floor = cells(building.width, building.height).filter(({ x, y }) => !isWall(building, x, y))
  const inRoom = ({ x, y }: Point) => Object.values(building.rooms).some((area) => cellIn(area, x, y))
  const stations = building.templates.flatMap((template) => template.stations)
  const destinations = [
    ...stations,
    ...Object.values(building.sabotage).flat(),
    ...building.elderSigns,
    ...building.beacons,
    ...building.screens,
    ...building.monsters,
    ...building.vents,
  ]
  const fronts = [...stations, ...building.elderSigns, ...building.beacons, ...building.screens].map(({ x, y, turn }) => ({
    x: x + frontOf(turn).x,
    y: y + frontOf(turn).y,
  }))
  const props = [...stations, ...building.elderSigns, ...building.beacons, ...building.screens].map(({ x, y, prop }) => prop ?? { x, y })
  const lonelyDoors = building.doors.filter((door) => !doorsOf(door.room, { ...building, doors: [door] }).length)
  const doorways = floor
    .filter((cell) => !inRoom(cell))
    .flatMap(({ x, y }) => [
      { x: x + 1, y },
      { x: x - 1, y },
      { x, y: y + 1 },
      { x, y: y - 1 },
    ])
    .filter(({ x, y }) => !isWall(building, x, y))
  const reachable = reachableFrom(building, building.spawn)
  return [
    ...list(
      'Walls missing around the floor',
      floor.filter(({ x, y }) => x === 0 || y === 0 || x === building.width - 1 || y === building.height - 1),
    ),
    ...list(
      'Free cells that cannot be reached from the spawn',
      floor.filter(({ x, y }) => !collides(building, x + 0.5, y + 0.5) && !reachable({ x: x + 0.5, y: y + 0.5 })),
    ),
    ...list('Corners a bot gets caught on', snags(building)),
    ...list(
      'Stations, sabotage points or vents on a blocked cell',
      destinations.filter(({ x, y }) => collides(building, x, y)),
    ),
    ...list(
      'Station props outside the floor',
      props.filter(({ x, y }) => isWall(building, x, y)),
    ),
    ...list(
      'Blocked cell in front of a station',
      fronts.filter(({ x, y }) => isWall(building, x, y) || isCovered(building, x, y)),
    ),
    ...list(
      'Stations or elder signs inside the reach of a tentacle',
      [...stations, ...building.elderSigns, ...Object.values(building.sabotage).flat()].filter((station) =>
        building.monsters.some(
          (spawn) => spawn.kind === 'tentacle' && Math.hypot(spawn.x - station.x, spawn.y - station.y) <= TENTACLE_REACH + 0.5,
        ),
      ),
    ),
    ...list(
      'Blocked cell around the spawn',
      floor.filter(
        ({ x, y }) =>
          Math.hypot(x + 0.5 - building.spawn.x, y + 0.5 - building.spawn.y) <= SPAWN_CLEARANCE && isCellBlocked(building, x, y),
      ),
    ),
    ...lonelyDoors.map(({ room }) => `A door of "${room}" opens on no floor`),
    ...unsealed(building, floor).map((room) => `The doors of "${room}" do not seal it`),
    ...list(
      'Blocked doorway',
      doorways.filter(({ x, y }) => isCovered(building, x + 0.5, y + 0.5) && !inWall(building, { x: x + 0.5, y: y + 0.5 })),
    ),
  ]
}
