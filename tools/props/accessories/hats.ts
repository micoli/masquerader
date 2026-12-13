import { box, cyl, recoloured } from '../kit.ts'
import { move, rotate } from '../mesh.ts'

// Hats stand on the top of the shortest heads; the game lifts them over taller hair.
const TOP = 0.8

export const tricorn = () => [
  ...recoloured('tint', [rotate(cyl(0, 0, TOP, 0.25, 0.05, 'white', 3), -90, 'Z'), cyl(0, 0, TOP + 0.04, 0.13, 0.09, 'white', 8, 0.1)]),
  ...[0, 120, 240].map((angle) => rotate(box(0, -0.13, TOP + 0.045, 0.03, 0.03, 0.02, 'gold'), angle, 'Z')),
]

export const topHat = () => [
  ...recoloured('tint', [cyl(0, 0, TOP - 0.005, 0.21, 0.02, 'white', 12), cyl(0, 0, TOP + 0.01, 0.13, 0.22, 'white', 12)]),
  cyl(0, 0, TOP + 0.02, 0.132, 0.04, 'black', 12),
]

export const bicorne = () => [
  ...recoloured('tint', [box(0, 0, TOP - 0.01, 0.16, 0.42, 0.13, 'white', [0.4, 0.25])]),
  box(0.06, 0, TOP + 0.02, 0.02, 0.05, 0.06, 'gold'),
]

const point = (side: number) =>
  move(rotate(box(0, 0, 0, 0.09, 0.09, 0.22, 'white', [0.15, 0.15]), side * 40, 'Y'), side * 0.06, 0, TOP + 0.03)

export const jester = () => [
  ...recoloured('tint', [
    box(0, 0, TOP - 0.01, 0.3, 0.3, 0.06, 'white'),
    point(-1),
    point(1),
    move(box(0, 0, 0, 0.09, 0.09, 0.2, 'white', [0.15, 0.15]), 0, 0, TOP + 0.04),
  ]),
  ...[-1, 1].map((side) => cyl(side * 0.2, 0, TOP + 0.17, 0.025, 0.05, 'gold', 6)),
  cyl(0, 0, TOP + 0.23, 0.025, 0.05, 'gold', 6),
]

// A boater: the id predates the shape and is kept for saved outfits.
export const cavalier = () => [
  ...recoloured('tint', [cyl(0, 0, TOP - 0.005, 0.24, 0.025, 'white', 16), cyl(0, 0, TOP + 0.015, 0.145, 0.095, 'white', 16)]),
  cyl(0, 0, TOP + 0.02, 0.148, 0.035, 'black', 16),
]
