import { isWall, MAP_WIDTH, ROOMS, SPAWN } from './map'
import type { Room } from './places'
import { SABOTAGE_STATIONS } from './sabotage'
import { TEMPLATES } from './tasks'
import type { Point, SabotageKind, TaskKind } from './types'
import { VENTS } from './vents'

// Models face south by default; each quarter turn rotates them counterclockwise.
const SOUTH = 0
const EAST = 1
const NORTH = 2
const WEST = 3

export interface Prop extends Point {
  model: string
  turn: number
  lift: number
}

const solidCells: Point[] = []

const ornament = (model: string, x: number, y: number, turn = SOUTH, lift = 0): Prop => ({ model, x, y, turn, lift })

// Placed by its top-left cell; it blocks every cell it covers.
const furniture = (model: string, x: number, y: number, turn = SOUTH, width = 1, height = 1): Prop => {
  for (let dx = 0; dx < width; dx++) {
    for (let dy = 0; dy < height; dy++) solidCells.push({ x: x + dx, y: y + dy })
  }
  return ornament(model, x + width / 2, y + height / 2, turn)
}

// Only the north and west walls face the camera.
const northWall = (model: string, room: Room, x: number) => ornament(model, x, ROOMS[room].y + 0.04, SOUTH, 0.25)
const westWall = (model: string, room: Room, y: number) => ornament(model, ROOMS[room].x + 0.04, y, EAST, 0.25)

const TASK_MODELS: Record<TaskKind, string> = {
  wires: 'wire-box',
  swipe: 'card-reader',
  keypad: 'safe',
  targets: 'butterflies',
  transfer: 'gramophone',
  delivery: 'tray-table',
}

const SABOTAGE_MODELS: Record<SabotageKind, string> = { lights: 'fuse-box', boiler: 'valve' }

const isSouthern = ({ room, y }: Point & { room: Room }) => y > ROOMS[room].y + ROOMS[room].height / 2

// A station prop stands between its station and the nearest of the north and south walls.
const beside = (model: string, station: Point & { room: Room }) => {
  const south = isSouthern(station)
  return furniture(model, Math.floor(station.x), Math.floor(station.y) + (south ? 1 : -1), south ? NORTH : SOUTH)
}

// Centre of the prop that stands at a station.
export const propOf = (station: Point & { room: Room }): Point => ({
  x: Math.floor(station.x) + 0.5,
  y: Math.floor(station.y) + (isSouthern(station) ? 1.5 : -0.5),
})

const STATION_PROPS = [
  ...TEMPLATES.flatMap(({ kind, stations }) => stations.map((station) => beside(TASK_MODELS[kind], station))),
  ...(Object.keys(SABOTAGE_MODELS) as SabotageKind[]).flatMap((kind) =>
    SABOTAGE_STATIONS[kind].map((station) => beside(SABOTAGE_MODELS[kind], station)),
  ),
]

const LIBRARY = [
  ornament('rug-green', 5.5, 4.5),
  ...[4, 5, 6, 7].map((x) => furniture('bookshelf', x, 1)),
  ...[3, 4, 5].map((y) => furniture('bookshelf', 1, y, EAST)),
  furniture('desk', 3, 4),
  furniture('chair', 3, 3),
  furniture('armchair', 2, 6, EAST),
  furniture('clock', 9, 1),
]

const GALLERY = [
  ornament('rug-red', 19.5, 4.5),
  ...[16, 18, 20, 22].map((x, i) => northWall(i % 2 ? 'painting-portrait' : 'painting-landscape', 'gallery', x)),
  westWall('painting-portrait', 'gallery', 2.5),
  westWall('painting-landscape', 'gallery', 6.5),
  ...[17, 22].flatMap((x) => [furniture('bust', x, 2), furniture('bust', x, 6)]),
  furniture('sofa', 19, 5, NORTH, 2),
  furniture('plant', 13, 7),
  furniture('plant', 25, 7),
]

const CONSERVATORY = [
  ornament('rug-green', 33.5, 4.5),
  ...[29, 31, 33, 34].map((x) => furniture('plant', x, 1)),
  ...[1, 3, 5, 7].map((y) => furniture('plant', 37, y)),
  furniture('plant', 35, 7),
  furniture('plant', 29, 2),
  furniture('table', 32, 3),
  furniture('chair', 31, 3, EAST),
  furniture('chair', 33, 3, WEST),
]

const KITCHEN = [
  ...[6, 7, 9].map((x) => furniture('counter', x, 11)),
  furniture('stove', 1, 13, EAST),
  furniture('counter', 1, 14, EAST),
  furniture('counter', 1, 15, EAST),
  furniture('table', 3, 15),
  furniture('chair', 3, 14),
  furniture('chair', 3, 16, NORTH),
  furniture('barrel', 7, 18),
  furniture('barrel', 9, 18),
  furniture('barrel', 9, 17),
]

const BALLROOM = [
  ornament('rug-red', SPAWN.x, SPAWN.y),
  northWall('painting-portrait', 'ballroom', 16.5),
  northWall('painting-landscape', 'ballroom', 22),
  westWall('painting-portrait', 'ballroom', 12.5),
  westWall('painting-portrait', 'ballroom', 17.5),
  furniture('sofa', 14, 11, SOUTH, 2),
  furniture('sofa', 21, 18, NORTH, 2),
  furniture('piano', 23, 12, WEST, 2, 2),
  furniture('plant', 13, 11),
  furniture('plant', 25, 11),
  furniture('plant', 13, 18),
  furniture('plant', 25, 18),
  ...[16, 22].flatMap((x) => [furniture('candelabra', x, 13), furniture('candelabra', x, 16)]),
]

const STUDY = [
  ornament('rug-green', 33.5, 15),
  furniture('fireplace', 30, 11, SOUTH, 2),
  northWall('painting-landscape', 'study', 35.5),
  ...[13, 14, 15].map((y) => furniture('bookshelf', 29, y, EAST)),
  furniture('desk', 32, 14),
  furniture('chair', 32, 13),
  furniture('armchair', 31, 16, EAST),
  furniture('clock', 37, 14, WEST),
]

const BOILER_ROOM = [
  furniture('boiler', 3, 24),
  furniture('boiler', 6, 24),
  furniture('barrel', 1, 25),
  furniture('barrel', 1, 26),
  furniture('barrel', 5, 28),
  furniture('barrel', 6, 28),
]

const DINING_ROOM = [
  northWall('painting-portrait', 'diningRoom', 15.5),
  northWall('painting-landscape', 'diningRoom', 23.5),
  furniture('fireplace', 21, 22, SOUTH, 2),
  ...[16, 18, 20].map((x) => furniture('dining-table', x, 25, SOUTH, 2)),
  furniture('chair', 17, 24),
  ...[17, 19, 21].map((x) => furniture('chair', x, 26, NORTH)),
  furniture('chair', 22, 25, WEST),
  furniture('candelabra', 13, 22),
  furniture('candelabra', 25, 22),
]

const CHAPEL = [
  furniture('altar', 37, 24, WEST, 1, 2),
  ...[32, 35].flatMap((x) => [furniture('pew', x, 23, EAST, 1, 2), furniture('pew', x, 26, EAST, 1, 2)]),
  furniture('candelabra', 37, 23),
  furniture('candelabra', 37, 26),
]

export const BELL = ornament('bell', SPAWN.x, SPAWN.y)

export const PROPS: Prop[] = [
  BELL,
  ...VENTS.map(({ x, y }) => ornament('vent', x, y)),
  ...STATION_PROPS,
  ...LIBRARY,
  ...GALLERY,
  ...CONSERVATORY,
  ...KITCHEN,
  ...BALLROOM,
  ...STUDY,
  ...BOILER_ROOM,
  ...DINING_ROOM,
  ...CHAPEL,
]

const SOLID = new Set(solidCells.map(({ x, y }) => y * MAP_WIDTH + x))

// Furniture stops the living but, unlike a wall, can be seen over.
export const isBlocked = (x: number, y: number): boolean =>
  isWall(x, y) || SOLID.has(Math.floor(y) * MAP_WIDTH + Math.floor(x))
