import { cyl, lathe } from '../kit.ts'

export const barrel = () => [
  lathe(
    [
      [0, 0],
      [0.24, 0],
      [0.3, 0.2],
      [0.3, 0.42],
      [0.24, 0.62],
      [0, 0.62],
    ],
    10,
    'wood',
  ),
  ...[0.1, 0.49].map((z) => cyl(0, 0, z, 0.295, 0.035, 'iron')),
]
