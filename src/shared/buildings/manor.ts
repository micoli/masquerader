import {
  centerOf,
  EAST,
  furniture,
  NORTH,
  northWall,
  ornament,
  placer,
  rect,
  SOUTH,
  WEST,
  westWall,
} from '../furnish'
import type { BuildingDef } from '../building'

const rooms = {
  library: rect(1, 1, 9, 7),
  gallery: rect(13, 1, 13, 7),
  conservatory: rect(29, 1, 9, 7),
  kitchen: rect(1, 11, 9, 8),
  ballroom: rect(13, 11, 13, 8),
  study: rect(29, 11, 9, 8),
  boilerRoom: rect(1, 22, 9, 7),
  diningRoom: rect(13, 22, 13, 7),
  chapel: rect(29, 22, 9, 7),
}

const place = placer(rooms)
const spawn = centerOf(rooms.ballroom)

const library = [
  ornament('rug-green', 5.5, 4.5),
  ...[4, 5, 6, 7].map((x) => furniture('bookshelf', x, 1)),
  ...[3, 4, 5].map((y) => furniture('bookshelf', 1, y, EAST)),
  furniture('desk', 3, 4),
  furniture('chair', 3, 3),
  furniture('armchair', 2, 6, EAST),
  furniture('clock', 9, 1),
]

const gallery = [
  ornament('rug-red', 19.5, 4.5),
  ...[16, 18, 20, 22].map((x, i) => northWall(i % 2 ? 'painting-portrait' : 'painting-landscape', rooms.gallery, x)),
  westWall('painting-portrait', rooms.gallery, 2.5),
  westWall('painting-landscape', rooms.gallery, 6.5),
  ...[17, 22].flatMap((x) => [furniture('bust', x, 2), furniture('bust', x, 6)]),
  furniture('sofa', 19, 5, NORTH, 2),
  furniture('plant', 13, 7),
  furniture('plant', 25, 7),
]

const conservatory = [
  ornament('rug-green', 33.5, 4.5),
  ...[29, 31, 33, 34].map((x) => furniture('plant', x, 1)),
  ...[1, 3, 5, 7].map((y) => furniture('plant', 37, y)),
  furniture('plant', 35, 7),
  furniture('plant', 29, 2),
  furniture('table', 32, 3),
  furniture('chair', 31, 3, EAST),
  furniture('chair', 33, 3, WEST),
]

const kitchen = [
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

const ballroom = [
  ornament('rug-red', spawn.x, spawn.y),
  northWall('painting-portrait', rooms.ballroom, 16.5),
  northWall('painting-landscape', rooms.ballroom, 22),
  westWall('painting-portrait', rooms.ballroom, 12.5),
  westWall('painting-portrait', rooms.ballroom, 17.5),
  furniture('sofa', 14, 11, SOUTH, 2),
  furniture('sofa', 21, 18, NORTH, 2),
  furniture('piano', 23, 12, WEST, 2, 2),
  furniture('plant', 13, 11),
  furniture('plant', 25, 11),
  furniture('plant', 13, 18),
  furniture('plant', 25, 18),
  ...[16, 22].flatMap((x) => [furniture('candelabra', x, 13), furniture('candelabra', x, 16)]),
]

const study = [
  ornament('rug-green', 33.5, 15),
  furniture('fireplace', 30, 11, SOUTH, 2),
  northWall('painting-landscape', rooms.study, 35.5),
  ...[13, 14, 15].map((y) => furniture('bookshelf', 29, y, EAST)),
  furniture('desk', 32, 14),
  furniture('chair', 32, 13),
  furniture('armchair', 31, 16, EAST),
  furniture('clock', 37, 14, WEST),
]

const boilerRoom = [
  furniture('boiler', 3, 25),
  furniture('boiler', 6, 25),
  furniture('barrel', 1, 25),
  furniture('barrel', 1, 26),
  furniture('barrel', 5, 28),
  furniture('barrel', 6, 28),
]

const diningRoom = [
  northWall('painting-portrait', rooms.diningRoom, 15.5),
  northWall('painting-landscape', rooms.diningRoom, 23.5),
  furniture('fireplace', 21, 22, SOUTH, 2),
  ...[16, 18, 20].map((x) => furniture('dining-table', x, 25, SOUTH, 2)),
  furniture('chair', 17, 24),
  ...[17, 19, 21].map((x) => furniture('chair', x, 26, NORTH)),
  furniture('chair', 22, 25, WEST),
  furniture('candelabra', 13, 22),
  furniture('candelabra', 25, 22),
]

const chapel = [
  furniture('altar', 37, 24, WEST, 1, 2),
  ...[32, 35].flatMap((x) => [furniture('pew', x, 23, EAST, 1, 2), furniture('pew', x, 26, EAST, 1, 2)]),
  furniture('candelabra', 37, 23),
  furniture('candelabra', 37, 26),
]

export const MANOR: BuildingDef = {
  id: 'manor',
  width: 39,
  height: 30,
  rooms,
  corridors: [
    rect(10, 4, 3, 2),
    rect(26, 4, 3, 2),
    rect(4, 8, 2, 3),
    rect(18, 8, 2, 3),
    rect(33, 8, 2, 3),
    rect(10, 14, 3, 2),
    rect(4, 19, 2, 3),
    rect(18, 19, 2, 3),
    rect(33, 19, 2, 3),
    rect(10, 25, 3, 2),
    rect(26, 25, 3, 2),
  ],
  spawnRoom: 'ballroom',
  templates: [
    { kind: 'wires', stations: [place('library')] },
    { kind: 'wires', stations: [place('boilerRoom', false, true)] },
    { kind: 'swipe', stations: [place('study', true)] },
    { kind: 'keypad', stations: [place('chapel', true, true)] },
    { kind: 'keypad', stations: [place('kitchen')] },
    { kind: 'targets', stations: [place('conservatory', true)] },
    { kind: 'transfer', stations: [place('gallery', true)] },
    { kind: 'delivery', stations: [place('kitchen', false, true), place('diningRoom', true, true)] },
    { kind: 'delivery', stations: [place('boilerRoom'), place('chapel')] },
  ],
  passages: [
    [place('library', true, true), place('kitchen', true), place('boilerRoom', true)],
    [place('conservatory', true, true), place('study', true, true), place('chapel', true)],
    [place('gallery'), place('diningRoom', false, true)],
  ],
  sabotage: {
    lights: [place('study', false, true)],
    boiler: [place('boilerRoom', true, true), place('conservatory', false, true)],
  },
  furnishings: [
    ...library,
    ...gallery,
    ...conservatory,
    ...kitchen,
    ...ballroom,
    ...study,
    ...boilerRoom,
    ...diningRoom,
    ...chapel,
  ],
}
