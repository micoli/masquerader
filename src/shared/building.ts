import { ABBEY } from './buildings/abbey'
import { MANOR } from './buildings/manor'
import { centerOf, NORTH, ornament, SOUTH, type Place, type Prop, type Rect, type Room } from './furnish'
import type { Point, SabotageKind, TaskKind } from './types'

export interface BuildingDef {
  id: string
  width: number
  height: number
  rooms: Record<Room, Rect>
  corridors: Rect[]
  spawnRoom: Room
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

const isSouthern = (rooms: Record<Room, Rect>, { room, y }: Place) =>
  y > rooms[room].y + rooms[room].height / 2

// A station prop stands between its station and the nearest of the north and south walls.
export const propCell = (rooms: Record<Room, Rect>, station: Place): Point => ({
  x: Math.floor(station.x),
  y: Math.floor(station.y) + (isSouthern(rooms, station) ? 1 : -1),
})

const compile = (def: BuildingDef): Building => {
  const spawn = centerOf(def.rooms[def.spawnRoom])
  const vents = def.passages
    .flatMap((places, passage) => places.map((vent) => ({ ...vent, passage })))
    .map((vent, id) => ({ ...vent, id }))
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
  const props = [
    ornament('bell', spawn.x, spawn.y),
    ...vents.map(({ x, y }) => ornament('vent', x, y)),
    ...stationProps,
    ...def.furnishings,
  ]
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
}

const SABOTAGE_MODELS: Record<SabotageKind, string> = { lights: 'fuse-box', boiler: 'valve' }

export const BUILDINGS: Record<string, Building> = Object.fromEntries(
  [MANOR, ABBEY].map((def) => [def.id, compile(def)]),
)

export const BUILDING_IDS = Object.keys(BUILDINGS)

let active = BUILDINGS.manor

export const building = (): Building => active

export const useBuilding = (id: string): boolean => {
  const next = BUILDINGS[id]
  if (!next) return false
  active = next
  return true
}
