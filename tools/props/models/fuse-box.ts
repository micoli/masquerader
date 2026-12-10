import { box } from '../kit.ts'

export const fuseBox = () => [
  box(0, 0.12, 0, 0.14, 0.12, 0.5, 'iron'),
  box(0, 0.08, 0.42, 0.66, 0.22, 0.56, 'iron'),
  box(0, -0.04, 0.47, 0.54, 0.025, 0.46, 'stone_dark'),
  ...Array.from({ length: 4 }, (_, k) => box(-0.18 + 0.12 * k, -0.065, 0.6, 0.06, 0.04, 0.17, 'black')),
  ...Array.from({ length: 4 }, (_, k) => box(-0.18 + 0.12 * k, -0.09, 0.7, 0.045, 0.035, 0.05, 'red')),
  box(0, -0.06, 0.84, 0.16, 0.02, 0.06, 'flame'),
]
