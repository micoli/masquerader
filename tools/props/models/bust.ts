import { box, cyl } from '../kit.ts'

export const bust = () => [
  box(0, 0, 0, 0.36, 0.36, 0.08, 'stone_dark'),
  cyl(0, 0, 0.07, 0.12, 0.5, 'stone', 8),
  box(0, 0, 0.56, 0.34, 0.34, 0.06, 'stone_dark'),
  box(0, 0, 0.61, 0.32, 0.18, 0.16, 'white', [0.6, 0.9]),
  box(0, 0, 0.76, 0.17, 0.18, 0.2, 'white'),
  box(0, -0.1, 0.83, 0.04, 0.04, 0.05, 'white'),
]
