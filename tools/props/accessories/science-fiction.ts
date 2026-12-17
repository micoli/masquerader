import { box, cyl, recoloured } from '../kit.ts'
import { move, rotate } from '../mesh.ts'
import { band, EYES, FACE } from './face.ts'

const TOP = 0.8
const BACK = 0.085
const SHOULDERS = 0.49
const HAND_X = 0.135
const WRIST = 0.3

export const visor = () => [
  ...recoloured('colour', [box(0, FACE, EYES - 0.065, 0.32, 0.03, 0.13, 'white')]),
  box(0, FACE - 0.016, EYES - 0.045, 0.27, 0.012, 0.09, 'sky'),
]

export const helmet = () => [
  ...recoloured('colour', [cyl(0, 0, 0.56, 0.2, 0.28, 'white', 14), box(0, FACE - 0.03, EYES - 0.07, 0.3, 0.05, 0.14, 'white')]),
  box(0, FACE - 0.058, EYES - 0.055, 0.25, 0.012, 0.1, 'glass'),
]

export const goggles = () => [
  ...band(0.26, 0.04),
  ...recoloured(
    'colour',
    [-1, 1].map((side) => move(rotate(cyl(0, 0, 0, 0.055, 0.04, 'white', 10), 90, 'X'), side * 0.07, FACE - 0.005, EYES)),
  ),
  ...[-1, 1].map((side) => move(rotate(cyl(0, 0, 0, 0.04, 0.03, 'glass', 10), 90, 'X'), side * 0.07, FACE - 0.025, EYES)),
]

export const respirator = () => [
  ...recoloured('colour', [box(0, FACE - 0.01, 0.46, 0.2, 0.06, 0.14, 'white')]),
  ...[-1, 1].map((side) => move(rotate(cyl(0, 0, 0, 0.035, 0.07, 'iron', 8), 90, 'X'), side * 0.115, FACE - 0.02, 0.5)),
]

export const headset = () => [
  ...recoloured('tint', [
    box(0, 0, TOP - 0.02, 0.32, 0.06, 0.05, 'white'),
    ...[-1, 1].map((side) => box(side * 0.16, 0, 0.6, 0.05, 0.1, 0.22, 'white')),
  ]),
  box(-0.16, FACE + 0.06, 0.58, 0.02, 0.15, 0.02, 'black'),
  box(-0.16, FACE - 0.03, 0.57, 0.04, 0.04, 0.04, 'flame'),
]

export const antenna = () => [
  ...recoloured('tint', [cyl(0, 0, TOP - 0.01, 0.07, 0.04, 'white', 8)]),
  cyl(0, 0, TOP + 0.03, 0.01, 0.2, 'steel', 6),
  cyl(0, 0, TOP + 0.23, 0.03, 0.05, 'flame', 8),
]

export const crewCap = () => [
  ...recoloured('tint', [cyl(0, 0, TOP - 0.005, 0.18, 0.06, 'white', 14), box(0, FACE - 0.04, TOP - 0.005, 0.24, 0.12, 0.02, 'white')]),
  box(0, FACE - 0.03, TOP + 0.03, 0.05, 0.02, 0.03, 'gold'),
]

export const jetpack = () => [
  ...recoloured('tint', [box(0, BACK + 0.03, 0.14, 0.26, 0.1, 0.3, 'white')]),
  ...[-1, 1].map((side) => cyl(side * 0.07, BACK + 0.1, 0.12, 0.045, 0.34, 'iron', 8)),
  ...[-1, 1].map((side) => cyl(side * 0.07, BACK + 0.1, 0.1, 0.03, 0.03, 'flame', 8)),
]

export const mantle = () => [
  ...recoloured('tint', [box(0, BACK + 0.01, 0.2, 0.36, 0.02, SHOULDERS - 0.2, 'white', [0.8, 1])]),
  box(0, BACK - 0.005, SHOULDERS - 0.03, 0.3, 0.025, 0.035, 'steel'),
]

export const tech = () => [
  ...recoloured('tint', [box(HAND_X, 0, 0.252, 0.074, 0.074, WRIST - 0.25, 'white')]),
  box(HAND_X, -0.04, WRIST - 0.04, 0.03, 0.006, 0.02, 'flame'),
]

export const power = () => [
  ...recoloured('tint', [box(HAND_X, 0, 0.245, 0.09, 0.09, 0.06, 'white', [1.2, 1.2])]),
  box(HAND_X, 0, WRIST - 0.005, 0.1, 0.1, 0.08, 'steel', [1.15, 1.15]),
]
