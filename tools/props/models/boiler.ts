import { animated, box, cyl, corners, marker } from '../kit.ts'

export const boiler = () => [
  cyl(0, 0, 0.12, 0.55, 0.8, 'copper', 12),
  cyl(0, 0, 0.91, 0.55, 0.18, 'copper', 12, 0.2),
  cyl(0, 0, 1.08, 0.12, 0.3, 'iron', 8),
  marker('steam', [0, 0, 1.38]),
  ...[0.22, 0.78].map((z) => cyl(0, 0, z, 0.57, 0.05, 'brass', 12)),
  ...corners(0.6, 0.6).map(([x, y]) => box(x, y, 0, 0.12, 0.12, 0.14, 'iron')),
  box(0, -0.54, 0.24, 0.34, 0.06, 0.28, 'iron'),
  ...animated('flame', [0, -0.575, 0.29], [box(0, -0.575, 0.29, 0.22, 0.02, 0.14, 'flame')]),
  box(0, -0.55, 0.62, 0.2, 0.04, 0.12, 'white'),
  box(0.02, -0.575, 0.66, 0.1, 0.012, 0.02, 'red'),
]
