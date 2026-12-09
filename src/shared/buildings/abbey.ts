import type { BuildingDef } from '../building'
import { centerOf, EAST, furniture, NORTH, ornament, placer, rect, SOUTH, WEST } from '../furnish'

const rooms = {
  scriptorium: rect(1, 1, 10, 7),
  belfry: rect(14, 1, 9, 5),
  herbGarden: rect(26, 1, 10, 7),
  refectory: rect(1, 11, 8, 9),
  cloister: rect(13, 11, 11, 9),
  dormitory: rect(28, 11, 8, 9),
  kitchen: rect(1, 23, 10, 7),
  crypt: rect(14, 24, 9, 6),
  brewery: rect(26, 23, 10, 7),
}

const place = placer(rooms)
const spawn = centerOf(rooms.cloister)

const scriptorium = [
  ornament('rug-red', 6.5, 4.5),
  ...[3, 4, 5, 6, 7, 8].map((x) => furniture('bookshelf', x, 1)),
  ...[3, 4, 5].map((y) => furniture('bookshelf', 1, y, EAST)),
  furniture('desk', 4, 3),
  furniture('chair', 4, 2),
  furniture('desk', 7, 4),
  furniture('chair', 7, 5, NORTH),
  furniture('candelabra', 10, 1),
]

const belfry = [
  ornament('rug-red', 18.5, 3.5),
  furniture('candelabra', 14, 1),
  furniture('candelabra', 22, 1),
  furniture('clock', 17, 1),
  furniture('clock', 19, 1),
]

const herbGarden = [
  ornament('rug-green', 30.5, 4.5),
  ...[27, 28, 29, 30, 31, 32].map((x) => furniture('plant', x, 1)),
  furniture('plant', 35, 1),
  furniture('table', 30, 4),
  furniture('chair', 29, 4, EAST),
  furniture('chair', 31, 4, WEST),
  ...[3, 4, 5].map((y) => furniture('plant', 35, y)),
  ...[27, 28, 29].map((x) => furniture('plant', x, 7)),
  furniture('plant', 35, 7),
]

const refectory = [
  furniture('fireplace', 6, 11, SOUTH, 2),
  furniture('dining-table', 3, 15, SOUTH, 2),
  furniture('chair', 3, 14),
  furniture('chair', 4, 14),
  furniture('chair', 3, 16, NORTH),
  furniture('chair', 4, 16, NORTH),
  furniture('candelabra', 1, 19),
  furniture('candelabra', 8, 19),
]

const cloister = [
  ornament('rug-green', spawn.x, spawn.y),
  furniture('plant', 13, 11),
  furniture('plant', 23, 11),
  furniture('plant', 13, 19),
  furniture('plant', 23, 19),
  ...[15, 21].flatMap((x) => [furniture('bust', x, 12), furniture('bust', x, 18)]),
  furniture('sofa', 21, 13, SOUTH, 2),
]

const dormitory = [
  furniture('sofa', 29, 12, SOUTH, 2),
  furniture('sofa', 29, 15, SOUTH, 2),
  furniture('sofa', 33, 15, SOUTH, 2),
  furniture('sofa', 33, 17, NORTH, 2),
  furniture('candelabra', 28, 11),
  furniture('candelabra', 35, 19),
  furniture('clock', 35, 14, WEST),
]

const kitchen = [
  ...[1, 2, 3, 6, 7, 8].map((x) => furniture('counter', x, 23)),
  furniture('stove', 1, 25, EAST),
  furniture('counter', 1, 26, EAST),
  furniture('counter', 1, 27, EAST),
  furniture('table', 5, 26),
  furniture('chair', 5, 25),
  furniture('chair', 5, 27, NORTH),
  furniture('boiler', 7, 25),
  furniture('boiler', 8, 25),
  furniture('barrel', 5, 28),
  furniture('barrel', 6, 28),
]

const crypt = [
  furniture('candelabra', 14, 29),
  furniture('candelabra', 22, 29),
  furniture('altar', 18, 28, NORTH, 1, 2),
  furniture('pew', 16, 27, EAST, 1, 2),
  furniture('pew', 19, 26, EAST, 1, 2),
]

const brewery = [
  ...[28, 29, 33, 34].map((x) => furniture('barrel', x, 23)),
  ...[25, 26, 27, 29].map((y) => furniture('barrel', 35, y)),
  furniture('boiler', 29, 25),
  furniture('boiler', 34, 25),
  furniture('boiler', 30, 27),
]

export const ABBEY: BuildingDef = {
  id: 'abbey',
  width: 37,
  height: 31,
  rooms,
  corridors: [
    rect(11, 3, 3, 2),
    rect(23, 3, 3, 2),
    rect(4, 8, 2, 3),
    rect(17, 6, 3, 5),
    rect(31, 8, 2, 3),
    rect(9, 14, 4, 2),
    rect(24, 14, 4, 2),
    rect(4, 20, 2, 3),
    rect(17, 20, 3, 4),
    rect(31, 20, 2, 3),
    rect(11, 26, 3, 2),
    rect(23, 26, 3, 2),
  ],
  spawnRoom: 'cloister',
  templates: [
    { kind: 'wires', stations: [place('refectory')] },
    { kind: 'wires', stations: [place('scriptorium', false, true)] },
    { kind: 'swipe', stations: [place('dormitory', true)] },
    { kind: 'keypad', stations: [place('crypt', true, true)] },
    { kind: 'keypad', stations: [place('scriptorium', true)] },
    { kind: 'targets', stations: [place('herbGarden', true)] },
    { kind: 'transfer', stations: [place('belfry', true)] },
    { kind: 'delivery', stations: [place('kitchen', false, true), place('refectory', true, true)] },
    { kind: 'delivery', stations: [place('brewery'), place('dormitory', false, true)] },
  ],
  passages: [
    [place('scriptorium', true, true), place('refectory', true), place('kitchen', true)],
    [place('belfry', true, true), place('dormitory', true, true), place('crypt')],
    [place('brewery', true, true), place('herbGarden', true, true)],
  ],
  sabotage: {
    lights: [place('belfry', false, true)],
    boiler: [place('kitchen', true, true), place('brewery', false, true)],
  },
  furnishings: [
    ...scriptorium,
    ...belfry,
    ...herbGarden,
    ...refectory,
    ...cloister,
    ...dormitory,
    ...kitchen,
    ...crypt,
    ...brewery,
  ],
}
