import { box, cyl, lathe } from '../kit.ts'

// The emergency bell of the ballroom, on its pedestal.
export const bell = () => [
  cyl(0, 0, 0, 0.55, 0.1, 'wood_dark', 12),
  cyl(0, 0, 0.09, 0.42, 0.14, 'wood', 12),
  cyl(0, 0, 0.22, 0.44, 0.03, 'gold', 12),
  ...[-0.32, 0.32].map((x) => box(x, 0, 0.23, 0.08, 0.08, 0.8, 'wood_dark')),
  box(0, 0, 1.0, 0.78, 0.1, 0.09, 'wood'),
  lathe(
    [
      [0, 0],
      [0.27, 0],
      [0.23, 0.07],
      [0.18, 0.22],
      [0.14, 0.36],
      [0.05, 0.42],
      [0, 0.42],
    ],
    12,
    'gold',
    0.56,
  ),
  cyl(0, 0, 0.5, 0.05, 0.08, 'iron', 6),
  cyl(0, 0, 0.97, 0.03, 0.05, 'iron', 6),
]
