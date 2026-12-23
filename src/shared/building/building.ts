import type { Point, SabotageKind, TaskKind } from '../core/types'
import type { MonsterSpawn } from '../monsters/monsters'
import type { BuildingJson, CameraJson, FurnishingJson, PlaceJson, PlayerRange, Universe, WallSkin } from './buildingSchema'
import type { Camera } from './cameras'
import { type Area, frontOf, furniture, ornament, type Place, type Prop, type Room } from './furnish'
import { areaOf, cellIn, contains, middleOf } from './geometry'
import { HANGING_LIFT, hangingProp, hungOn } from './hangings'
import { standOnRugs } from './rugs'
import { type Block, blocksOf, indexAreas, indexBlocks, type Segment, type Wall, wallsOf } from './walls'

export interface BuildingDef {
  id: string
  width: number
  height: number
  rooms: Record<Room, Area>
  corridors: Area[]
  doors: DoorDef[]
  spawnRoom: Room
  universe: Universe
  wallSkin: WallSkin
  icon: string
  players?: PlayerRange
  templates: { kind: TaskKind; stations: Place[] }[]
  passages: Place[][]
  sabotage: Record<SabotageKind, Place[]>
  elderSigns: Place[]
  beacons: Place[]
  // In the order they are watched.
  cameras: Camera[]
  screens: Place[]
  monsters: MonsterSpawn[]
  maxMimics: number
  furnishings: Prop[]
}

// A closable stretch of a room outline, where the room meets a corridor.
export interface DoorDef {
  room: Room
  from: Point
  to: Point
}

export interface Vent extends Place {
  id: number
  passage: number
}

export interface Building extends BuildingDef {
  spawn: Point
  vents: Vent[]
  props: Prop[]
  floor: boolean[]
  solidIndex: Map<number, Point[]>
  areas: Area[]
  walls: Wall[]
  sightWalls: Segment[]
  wallIndex: Map<number, Block[]>
  areaIndex: Map<number, Area[]>
}

const propOfJson = (item: FurnishingJson, rooms: BuildingJson['rooms'], strict: boolean): Prop => {
  if (item.kind === 'hanging') {
    const shape = rooms[item.room]
    if (shape) return hangingProp(item, shape)
    if (strict) throw new Error(`A ${item.model} hangs in ${item.room}, which does not exist`)
    return ornament(item.model, item.at[0], item.at[1], 0, item.lift ?? HANGING_LIFT)
  }
  if (item.kind === 'furniture') return furniture(item.model, item.x, item.y, item.turn, item.width, item.height)
  return ornament(item.model, item.x, item.y, item.turn, item.lift)
}

const cameraOfJson = ({ room, at, turn, sweep, index }: CameraJson, rooms: BuildingJson['rooms']): Camera => {
  const { x, y } = hungOn(rooms[room]!, { x: at[0], y: at[1] }, 'in')
  return { room, x, y, turn, sweep, index }
}

// With `strict` off, a point outside every room gets no room instead of an error, so that an editor can still show it.
export const fromJson = (json: BuildingJson, strict = true): BuildingDef => {
  const rooms = Object.fromEntries(Object.entries(json.rooms).map(([name, shape]) => [name, areaOf(shape)]))
  const roomAt = (x: number, y: number) => {
    const found = Object.entries(rooms).find(([, area]) => contains(area, x, y))
    if (!found && strict) throw new Error(`Nothing can stand at (${x}, ${y}): it is outside every room`)
    return found?.[0] ?? ''
  }
  const station = ({ x, y, turn = 0 }: PlaceJson): Place => {
    const front = frontOf(turn)
    const stand = { x: x + 0.5 + front.x, y: y + 0.5 + front.y }
    return { room: roomAt(stand.x, stand.y), ...stand, prop: { x: x + 0.5, y: y + 0.5 }, turn }
  }
  const vent = ({ x, y }: PlaceJson): Place => ({ room: roomAt(x + 0.5, y + 0.5), x: x + 0.5, y: y + 0.5 })
  return {
    id: json.id,
    width: json.width,
    height: json.height,
    rooms,
    corridors: json.corridors.map(areaOf),
    doors: (json.doors ?? []).map(({ room, from, to }) => ({ room, from: { x: from[0], y: from[1] }, to: { x: to[0], y: to[1] } })),
    spawnRoom: json.spawnRoom,
    universe: json.universe,
    wallSkin: json.wallSkin,
    icon: json.icon,
    players: json.players,
    templates: json.templates.map(({ kind, stations }) => ({ kind, stations: stations.map(station) })),
    passages: json.passages.map((places) => places.map(vent)),
    sabotage: {
      lights: json.sabotage.lights.map(station),
      boiler: json.sabotage.boiler.map(station),
      communications: (json.sabotage.communications ?? []).map(station),
    },
    elderSigns: (json.elderSigns ?? []).map(station),
    beacons: (json.beacons ?? []).map(station),
    cameras: (json.cameras ?? [])
      .filter(({ room }) => room in json.rooms)
      .map((camera) => cameraOfJson(camera, json.rooms))
      .sort((a, b) => a.index - b.index),
    screens: (json.screens ?? []).map(station),
    maxMimics: json.maxMimics ?? 2,
    monsters: (json.monsters ?? []).map(({ kind, x, y }) => ({ kind, x: x + 0.5, y: y + 0.5 })),
    furnishings: json.furnishings.map((item) => propOfJson(item, json.rooms, strict)),
  }
}

// The unit squares of furniture, listed under every cell they overlap: they may stand half a cell off the grid.
const indexSolids = (squares: Point[], width: number): Map<number, Point[]> => {
  const index = new Map<number, Point[]>()
  squares.forEach((square) => {
    for (let y = Math.floor(square.y); y < square.y + 1; y++) {
      for (let x = Math.floor(square.x); x < square.x + 1; x++) {
        index.set(y * width + x, [...(index.get(y * width + x) ?? []), square])
      }
    }
  })
  return index
}

export const compile = (def: BuildingDef): Building => {
  const spawn = middleOf(def.rooms[def.spawnRoom]!)
  const vents = def.passages.flatMap((places, passage) => places.map((vent) => ({ ...vent, passage }))).map((vent, id) => ({ ...vent, id }))
  const stations = [
    ...def.templates.flatMap(({ kind, stations }) => stations.map((station) => ({ station, model: taskModel(kind, def.universe) }))),
    ...(Object.keys(def.sabotage) as SabotageKind[]).flatMap((kind) =>
      def.sabotage[kind].map((station) => ({ station, model: SABOTAGE_MODELS[kind] })),
    ),
    ...def.elderSigns.map((station) => ({ station, model: ELDER_SIGN_MODEL })),
    ...def.beacons.map((station) => ({ station, model: BEACON_MODEL })),
    ...def.screens.map((station) => ({ station, model: SCREEN_MODELS[def.universe] })),
  ]
  const stationProps = stations.map(({ station, model }) => {
    const prop = station.prop ?? station
    return {
      ...ornament(model, prop.x, prop.y, station.turn),
      cells: [{ x: prop.x - 0.5, y: prop.y - 0.5 }],
    }
  })
  const props = standOnRugs([
    ornament('bell', spawn.x, spawn.y),
    ...vents.map(({ x, y }) => ornament('vent', x, y)),
    ...stationProps,
    ...def.cameras.map(({ x, y, turn }) => ornament(CAMERA_MODEL, x, y, turn, CAMERA_LIFT)),
    ...def.furnishings,
  ])
  const areas = [...Object.values(def.rooms), ...def.corridors]
  const floor = Array.from({ length: def.width * def.height }, (_, i) => {
    const x = i % def.width
    const y = Math.floor(i / def.width)
    return areas.some((area) => cellIn(area, x, y))
  })
  const solidIndex = indexSolids(
    props.flatMap(({ cells }) => cells),
    def.width,
  )
  const walls = wallsOf(areas, { rooms: Object.values(def.rooms), gaps: def.doors.map(({ from, to }) => ({ a: from, b: to })) })
  return {
    ...def,
    spawn,
    vents,
    props,
    floor,
    solidIndex,
    areas,
    walls,
    sightWalls: walls.filter(({ thick }) => thick),
    wallIndex: indexBlocks(blocksOf(walls), def.width),
    areaIndex: indexAreas(areas, def.width),
  }
}

export const TASK_MODELS: Record<TaskKind, string> = {
  wires: 'wire-box',
  swipe: 'card-reader',
  keypad: 'safe',
  targets: 'butterflies',
  transfer: 'gramophone',
  delivery: 'tray-table',
  mice: 'mouse-hole',
  cups: 'cloche-table',
  piano: 'piano',
  champagne: 'champagne-tower',
  masks: 'mask-stand',
  candelabra: 'candelabra-stand',
  oscilloscope: 'oscilloscope',
  books: 'bookshelf',
  laser: 'laser',
  rings: 'ring-dial',
  morse: 'telegraph',
  vials: 'vials',
  codex: 'codex',
  robot: 'robot',
  levers: 'levers',
}

// Fixtures that fit a universe better than the default one of their task kind.
const TASK_MODELS_OF: Record<Universe, Partial<Record<TaskKind, string>>> = {
  historical: {},
  'science-fiction': {
    keypad: 'airlock-panel',
    transfer: 'data-terminal',
    targets: 'hologram',
    cups: 'sample-table',
    piano: 'synth',
    champagne: 'coolant-tank',
    masks: 'helmet-rack',
    candelabra: 'beacon',
    books: 'data-shelf',
    morse: 'comms-console',
  },
  horror: { keypad: 'reliquary', piano: 'organ', champagne: 'cauldron' },
}

export const taskModel = (kind: TaskKind, universe: Universe): string => TASK_MODELS_OF[universe][kind] ?? TASK_MODELS[kind]

export const ELDER_SIGN_MODEL = 'elder-sign'
export const BEACON_MODEL = 'sonar-beacon'

export const SCREEN_MODELS: Record<Universe, string> = {
  historical: 'screen',
  'science-fiction': 'screen-flat',
  horror: 'screen-green',
}
export const CAMERA_MODEL = 'camera'
export const CAMERA_LIFT = 1.1

export const SABOTAGE_MODELS: Record<SabotageKind, string> = { lights: 'fuse-box', boiler: 'valve', communications: 'radio' }

const sources = import.meta.glob<BuildingJson>('./buildings/*.json', { eager: true, import: 'default' })

// The manor comes first: it is the default building.
export const BUILDINGS: Record<string, Building> = Object.fromEntries(
  Object.values(sources)
    .filter((json) => import.meta.env.DEV || json.enabled !== false)
    .sort((a, b) => Number(b.id === 'manor') - Number(a.id === 'manor') || a.id.localeCompare(b.id))
    .map((json) => [json.id, compile(fromJson(json))]),
)

export const BUILDING_IDS = Object.keys(BUILDINGS)

export const DEFAULT_BUILDING = BUILDINGS.manor

export const isWall = ({ floor, width }: Building, x: number, y: number): boolean => {
  const cellX = Math.floor(x)
  if (cellX < 0 || cellX >= width) return true
  return !floor[Math.floor(y) * width + cellX]
}
