import { box, cyl, table } from '../kit.ts'

export const screen = () => [
  ...table(0.7, 0.5, 0.36),
  box(0, 0.03, 0.43, 0.56, 0.36, 0.44, 'wood_dark'),
  box(-0.05, -0.155, 0.49, 0.38, 0.015, 0.32, 'glass'),
  ...[0.55, 0.65].map((z) => cyl(0.21, -0.16, z, 0.025, 0.05, 'brass', 8)),
]

export const camera = () => [
  box(0, 0.06, 0.08, 0.08, 0.1, 0.06, 'iron'),
  box(0, -0.06, 0.02, 0.16, 0.24, 0.14, 'steel'),
  box(0, -0.19, 0.05, 0.09, 0.03, 0.09, 'black'),
]
