import { compile, fromJson } from './building'
import type { BuildingJson } from './buildingSchema'
import manor from './buildings/manor.json'

const rect = (x: number, y: number, width: number, height: number) => ({
  points: [
    [x, y],
    [x + width, y],
    [x + width, y + height],
    [x, y + height],
  ] as [number, number][],
})

// A fixed floor plan: the shipped buildings change with the editor, so tests must not rely on their coordinates.
export const FIXTURE = compile(
  fromJson({
    ...(manor as unknown as BuildingJson),
    id: 'fixture',
    spawnRoom: 'library',
    rooms: { library: rect(2, 2, 8, 6), gallery: rect(14, 2, 6, 6), kitchen: rect(2, 11, 8, 5) },
    corridors: [rect(10, 3, 4, 4), rect(4, 8, 4, 3)],
    doors: [
      { room: 'library', from: [10, 3], to: [10, 7] },
      { room: 'library', from: [4, 8], to: [8, 8] },
      { room: 'gallery', from: [14, 3], to: [14, 7] },
      { room: 'kitchen', from: [4, 11], to: [8, 11] },
    ],
    templates: [
      {
        kind: 'wires',
        stations: [
          { x: 3, y: 2 },
          { x: 5, y: 2 },
        ],
      },
    ],
    passages: [],
    sabotage: {
      lights: [{ x: 7, y: 2 }],
      boiler: [
        { x: 16, y: 2 },
        { x: 3, y: 11 },
      ],
      communications: [],
    },
    furnishings: [],
    cameras: [],
    screens: [],
  }),
)
