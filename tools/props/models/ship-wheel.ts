import { animated, box, cyl } from '../kit.ts'

export const shipWheel = () => [
  cyl(0, 0, 0, 0.12, 0.06, 'wood_dark', 8),
  box(0, 0, 0.06, 0.1, 0.1, 0.6, 'wood_dark'),
  box(0, 0.06, 0.62, 0.14, 0.14, 0.1, 'brass'),
  ...animated(
    'wheel',
    [0, -0.02, 0.8],
    [
      cyl(0, -0.02, 0.8, 0.26, 0.04, 'wood', 12, 0.26),
      ...[0, 1, 2, 3].map((i) => box(0, -0.02, 0.8 - 0.28 + (i % 2) * 0.28, i % 2 ? 0.6 : 0.04, 0.04, i % 2 ? 0.04 : 0.6, 'wood_dark')),
      cyl(0, -0.02, 0.8, 0.06, 0.06, 'brass', 8),
    ],
  ),
]
