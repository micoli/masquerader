import type { Point, SabotageKind, TaskKind } from '../core/types'
import type { BuildingJson, FurnishingJson, PlaceJson, WallSkin } from './buildingSchema'
import { centerOf, furniture, NORTH, ornament, type Place, type Prop, placer, type Rect, type Room, SOUTH } from './furnish'
import { standOnRugs } from './rugs'

export interface BuildingDef {
  id: string
  width: number
  height: number
  rooms: Record<Room, Rect>
  corridors: Rect[]
  spawnRoom: Room
  wallSkin: WallSkin
  icon: string
  templates: { kind: TaskKind; stations: Place[] }[]
  passages: Place[][]
  sabotage: Record<SabotageKind, Place[]>
  furnishings: Prop[]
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
  solid: Set<number>
}

const isSouthern = (rooms: Record<Room, Rect>, { room, y }: Place) => y > rooms[room].y + rooms[room].height / 2

// A station prop stands between its station and the nearest of the north and south walls.
export const propCell = (rooms: Record<Room, Rect>, station: Place): Point => ({
  x: Math.floor(station.x),
  y: Math.floor(station.y) + (isSouthern(rooms, station) ? 1 : -1),
})

const propOfJson = (item: FurnishingJson): Prop => {
  if (item.kind === 'furniture') return furniture(item.model, item.x, item.y, item.turn, item.width, item.height)
  return ornament(item.model, item.x, item.y, item.turn, item.lift)
}

export const fromJson = (json: BuildingJson): BuildingDef => {
  const place = placer(json.rooms)
  const at = ({ room, right, bottom }: PlaceJson) => place(room, right, bottom)
  return {
    id: json.id,
    width: json.width,
    height: json.height,
    rooms: json.rooms,
    corridors: json.corridors,
    spawnRoom: json.spawnRoom,
    wallSkin: json.wallSkin,
    icon: json.icon,
    templates: json.templates.map(({ kind, stations }) => ({ kind, stations: stations.map(at) })),
    passages: json.passages.map((places) => places.map(at)),
    sabotage: {
      lights: json.sabotage.lights.map(at),
      boiler: json.sabotage.boiler.map(at),
      communications: (json.sabotage.communications ?? []).map(at),
    },
    furnishings: json.furnishings.map(propOfJson),
  }
}

export const compile = (def: BuildingDef): Building => {
  const spawn = centerOf(def.rooms[def.spawnRoom])
  const vents = def.passages.flatMap((places, passage) => places.map((vent) => ({ ...vent, passage }))).map((vent, id) => ({ ...vent, id }))
  const stations = [
    ...def.templates.flatMap(({ kind, stations }) => stations.map((station) => ({ station, model: TASK_MODELS[kind] }))),
    ...(Object.keys(def.sabotage) as SabotageKind[]).flatMap((kind) =>
      def.sabotage[kind].map((station) => ({ station, model: SABOTAGE_MODELS[kind] })),
    ),
  ]
  const stationProps = stations.map(({ station, model }) => {
    const { x, y } = propCell(def.rooms, station)
    const south = isSouthern(def.rooms, station)
    return {
      ...ornament(model, x + 0.5, y + 0.5, south ? NORTH : SOUTH),
      cells: [{ x, y }],
    }
  })
  const props = standOnRugs([
    ornament('bell', spawn.x, spawn.y),
    ...vents.map(({ x, y }) => ornament('vent', x, y)),
    ...stationProps,
    ...def.furnishings,
  ])
  const areas = [...Object.values(def.rooms), ...def.corridors]
  const floor = Array.from({ length: def.width * def.height }, (_, i) => {
    const x = i % def.width
    const y = Math.floor(i / def.width)
    return areas.some((a) => x >= a.x && x < a.x + a.width && y >= a.y && y < a.y + a.height)
  })
  const solid = new Set(props.flatMap(({ cells }) => cells.map(({ x, y }) => y * def.width + x)))
  return { ...def, spawn, vents, props, floor, solid }
}

const TASK_MODELS: Record<TaskKind, string> = {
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

const SABOTAGE_MODELS: Record<SabotageKind, string> = { lights: 'fuse-box', boiler: 'valve', communications: 'radio' }

const sources = import.meta.glob<BuildingJson>('./buildings/*.json', { eager: true, import: 'default' })

// The manor comes first: it is the default building.
export const BUILDINGS: Record<string, Building> = Object.fromEntries(
  Object.values(sources)
    .sort((a, b) => Number(b.id === 'manor') - Number(a.id === 'manor') || a.id.localeCompare(b.id))
    .map((json) => [json.id, compile(fromJson(json))]),
)

export const BUILDING_IDS = Object.keys(BUILDINGS)

let active = BUILDINGS.manor

export const building = (): Building => active

// Runs something against a building without changing the one in use.
export const withBuilding = <T>(candidate: Building, run: () => T): T => {
  const previous = active
  active = candidate
  try {
    return run()
  } finally {
    active = previous
  }
}

export const useBuilding = (id: string): boolean => {
  const next = BUILDINGS[id]
  if (!next) return false
  active = next
  return true
}
