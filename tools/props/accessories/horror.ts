import { box, cyl, recoloured } from '../kit.ts'
import { move, rotate } from '../mesh.ts'
import { band, EYES, eyeHoles, FACE } from './face.ts'

const TOP = 0.8
const BACK = 0.085
const SHOULDERS = 0.49
const HAND_X = 0.135
const WRIST = 0.3

export const hood = () => [
  ...recoloured('colour', [
    box(0, 0, 0.74, 0.34, 0.34, 0.08, 'white'),
    box(0, 0.14, 0.45, 0.34, 0.08, 0.32, 'white'),
    ...[-1, 1].map((side) => box(side * 0.165, 0, 0.45, 0.04, 0.3, 0.32, 'white')),
  ]),
  box(0, FACE - 0.005, EYES - 0.06, 0.26, 0.012, 0.13, 'black'),
  ...eyeHoles(),
]

export const gasMask = () => [
  ...recoloured('colour', [box(0, FACE - 0.01, 0.5, 0.22, 0.05, 0.24, 'white')]),
  move(rotate(cyl(0, 0, 0, 0.05, 0.1, 'iron', 8), 90, 'X'), 0, FACE - 0.06, 0.5),
  ...[-1, 1].map((side) => move(rotate(cyl(0, 0, 0, 0.04, 0.02, 'glass', 8), 90, 'X'), side * 0.06, FACE - 0.04, EYES)),
]

export const skull = () => [
  ...recoloured('colour', [box(0, FACE, 0.5, 0.25, 0.025, 0.28, 'white', [0.85, 1])]),
  ...[-1, 1].map((side) => box(side * 0.06, FACE - 0.012, EYES - 0.03, 0.07, 0.01, 0.07, 'black')),
  box(0, FACE - 0.012, 0.58, 0.03, 0.01, 0.05, 'black'),
  ...[-0.06, -0.02, 0.02, 0.06].map((x) => box(x, FACE - 0.012, 0.5, 0.025, 0.01, 0.05, 'black')),
]

export const tentacles = () => [
  ...band(),
  ...recoloured(
    'colour',
    [-0.08, 0, 0.08].map((x, i) => box(x, FACE - 0.01, 0.4 - i * 0.01, 0.045, 0.035, 0.24 + i * 0.02, 'white', [0.35, 0.35])),
  ),
  ...eyeHoles(),
]

export const horns = () => [
  ...recoloured('tint', [box(0, 0, TOP - 0.02, 0.3, 0.3, 0.05, 'white')]),
  ...[-1, 1].map((side) => move(rotate(box(0, 0, 0, 0.05, 0.05, 0.2, 'white', [0.3, 0.3]), side * 25, 'Y'), side * 0.15, 0, TOP)),
]

export const souwester = () => [
  ...recoloured('tint', [
    cyl(0, 0, TOP - 0.005, 0.15, 0.1, 'white', 12),
    box(0, 0.12, TOP - 0.03, 0.32, 0.2, 0.025, 'white'),
    box(0, -0.12, TOP - 0.005, 0.26, 0.1, 0.02, 'white'),
  ]),
]

export const crown = () => [
  ...recoloured('tint', [cyl(0, 0, TOP - 0.01, 0.17, 0.05, 'white', 10)]),
  ...[0, 72, 144, 216, 288].map((angle) =>
    move(
      rotate(box(0, 0, 0, 0.03, 0.03, 0.14, 'gold', [0.2, 0.2]), angle, 'Z'),
      0.15 * Math.cos((angle * Math.PI) / 180),
      0.15 * Math.sin((angle * Math.PI) / 180),
      TOP + 0.03,
    ),
  ),
]

export const robe = () => [
  ...recoloured('tint', [box(0, BACK + 0.03, 0.02, 0.34, 0.03, SHOULDERS - 0.02, 'white', [1.3, 1])]),
  box(0, BACK - 0.005, SHOULDERS - 0.03, 0.26, 0.025, 0.035, 'black'),
]

export const seaCloak = () => [
  ...recoloured('tint', [box(0, BACK + 0.02, 0.1, 0.3, 0.02, SHOULDERS - 0.1, 'white', [0.9, 1])]),
  ...[-0.1, 0, 0.1].map((x) => box(x, BACK + 0.02, 0.04, 0.07, 0.02, 0.08, 'leaf')),
]

export const claws = () => [
  ...recoloured('tint', [box(HAND_X, 0, 0.252, 0.074, 0.074, WRIST - 0.25, 'white')]),
  ...[-0.02, 0, 0.02].map((x) => box(HAND_X + x, 0, 0.19, 0.012, 0.012, 0.07, 'white', [0.3, 0.3])),
]

export const wraps = () => [
  ...recoloured(
    'tint',
    [0, 1, 2].map((i) => box(HAND_X, 0, 0.255 + i * 0.015, 0.082, 0.082, 0.01, 'white')),
  ),
  box(HAND_X, 0, 0.24, 0.07, 0.07, 0.06, 'cream'),
]
