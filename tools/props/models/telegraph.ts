import { box, cyl, table } from '../kit.ts'

export const telegraph = () => [
  ...table(0.6, 0.5, 0.42),
  box(0, 0.02, 0.45, 0.4, 0.3, 0.04, 'iron'),
  cyl(-0.1, 0.02, 0.5, 0.025, 0.06, 'brass', 8),
  box(0.04, 0.02, 0.53, 0.26, 0.03, 0.02, 'brass'),
  cyl(0.15, 0.02, 0.52, 0.035, 0.04, 'black', 8),
  cyl(0.15, -0.1, 0.5, 0.025, 0.05, 'red', 8),
]
