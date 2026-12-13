import { cyl, table } from '../kit.ts'

const CHAMPAGNE_LEVELS = [
  [
    [-0.16, -0.08],
    [0, -0.08],
    [0.16, -0.08],
    [-0.08, 0.08],
    [0.08, 0.08],
  ],
  [
    [-0.08, 0],
    [0.08, 0],
  ],
  [[0, 0]],
] as const

export const champagneTower = () => [
  ...table(0.7, 0.6, 0.5, 'wood', 'white'),
  ...CHAMPAGNE_LEVELS.flatMap((glasses, level) => {
    const z = 0.58 + level * 0.13
    return glasses.flatMap(([x, y]) => [
      cyl(x, y, z, 0.035, 0.01, 'glass', 6),
      cyl(x, y, z + 0.01, 0.008, 0.06, 'glass', 4),
      cyl(x, y, z + 0.07, 0.025, 0.04, 'gold', 6, 0.06),
    ])
  }),
  cyl(0.24, 0.12, 0.58, 0.045, 0.2, 'green', 8),
  cyl(0.24, 0.12, 0.78, 0.018, 0.08, 'gold', 6),
]
