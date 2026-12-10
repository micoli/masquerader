import { box, recoloured } from '../kit.ts'

const BACK = 0.085
const SHOULDERS = 0.49

export const short = () => [
  ...recoloured('tint', [box(0, BACK, 0.22, 0.27, 0.02, SHOULDERS - 0.22, 'white', [0.85, 1])]),
  box(0, BACK - 0.005, SHOULDERS - 0.03, 0.29, 0.025, 0.035, 'gold'),
]

export const long = () => [
  ...recoloured('tint', [box(0, BACK + 0.03, 0.08, 0.34, 0.02, SHOULDERS - 0.08, 'white', [0.75, 1])]),
  box(0, BACK - 0.005, SHOULDERS - 0.03, 0.27, 0.025, 0.035, 'gold'),
]

export const collared = () => [
  ...recoloured('tint', [
    box(0, BACK + 0.02, 0.14, 0.3, 0.02, SHOULDERS - 0.14, 'white', [0.8, 1]),
    box(0, BACK - 0.01, SHOULDERS - 0.01, 0.3, 0.02, 0.12, 'white', [1.2, 1]),
  ]),
  box(0, BACK - 0.02, SHOULDERS - 0.03, 0.08, 0.02, 0.04, 'gold'),
]
