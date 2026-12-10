import { box, corners } from '../kit.ts'

export const safe = () => [
  box(0, 0, 0.06, 0.66, 0.52, 0.66, 'iron'),
  box(0, -0.265, 0.12, 0.52, 0.03, 0.54, 'steel'),
  box(0.15, -0.29, 0.42, 0.14, 0.025, 0.14, 'brass'),
  box(-0.13, -0.29, 0.34, 0.04, 0.04, 0.2, 'brass'),
  ...corners(0.54, 0.4).map(([x, y]) => box(x, y, 0, 0.1, 0.1, 0.07, 'black')),
]
