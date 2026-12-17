import { cyl, lathe } from '../kit.ts'

export const fountain = () => [
  cyl(0, 0, 0, 0.95, 0.22, 'stone', 16),
  cyl(0, 0, 0.22, 0.85, 0.02, 'sky', 16),
  cyl(0, 0, 0.22, 0.2, 0.5, 'stone_dark', 8),
  lathe(
    [
      [0, 0],
      [0.45, 0.06],
      [0.5, 0.14],
      [0, 0.1],
    ],
    12,
    'stone',
    0.7,
  ),
  cyl(0, 0, 0.8, 0.07, 0.3, 'stone_dark', 8, 0.03),
  cyl(0, 0, 1.1, 0.04, 0.12, 'glass', 6, 0.1),
]
