import { box, cyl, table } from '../kit.ts'

const FLASKS = [
  [-0.2, 'red'],
  [-0.1, 'blue'],
  [0, 'leaf'],
  [0.1, 'gold'],
  [0.2, 'glass'],
] as const

export const vials = () => [
  ...table(0.6, 0.5, 0.42),
  box(0, 0, 0.45, 0.5, 0.18, 0.03, 'wood_dark'),
  ...FLASKS.flatMap(([x, colour]) => [cyl(x, 0, 0.48, 0.035, 0.1, colour, 8), cyl(x, 0, 0.58, 0.015, 0.05, 'glass', 6)]),
]
