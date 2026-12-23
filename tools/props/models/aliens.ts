import { box, cyl, lathe } from '../kit.ts'
import { move, rotate } from '../mesh.ts'

// Creatures face +X, the heading the game turns them from.
export const lurker = () => [
  box(0, 0, 0.32, 0.62, 0.24, 0.18, 'night', [0.8, 0.6]),
  box(0.38, 0, 0.42, 0.3, 0.2, 0.16, 'black', [0.6, 0.7]),
  ...[-0.05, 0.05].map((y) => box(0.52, y, 0.48, 0.03, 0.04, 0.04, 'flame')),
  ...[-1, 1].flatMap((side) =>
    [-0.22, 0.02, 0.24].flatMap((x) => [
      box(x, side * 0.22, 0.34, 0.06, 0.24, 0.05, 'iron'),
      box(x, side * 0.34, 0, 0.05, 0.05, 0.38, 'black', [1.4, 1.4]),
    ]),
  ),
  ...[0, 1, 2].map((i) => box(-0.36 - i * 0.14, 0, 0.36 + i * 0.07, 0.16, 0.12 - i * 0.03, 0.09 - i * 0.02, 'night')),
]

export const melter = () => [
  lathe(
    [
      [0.42, 0],
      [0.38, 0.14],
      [0.28, 0.36],
      [0.16, 0.5],
      [0, 0.56],
    ],
    10,
    'leaf',
  ),
  ...[
    [0.2, 0.18, 0.3],
    [-0.22, 0.1, 0.34],
    [-0.05, -0.24, 0.32],
  ].map(([x, y, z]) => cyl(x!, y!, z!, 0.09, 0.12, 'rug_green', 8, 0.02)),
  ...[-0.11, 0.11].map((y) => box(0.27, y, 0.34, 0.06, 0.08, 0.08, 'flame')),
  box(0.38, 0, 0.1, 0.12, 0.2, 0.06, 'black'),
  ...[0, 60, 120, 180, 240, 300].map((angle) => move(rotate(box(0.44, 0, 0, 0.16, 0.08, 0.04, 'rug_green'), angle, 'Z'), 0, 0, 0)),
]

export const sonarBeacon = () => [
  cyl(0, 0, 0, 0.3, 0.1, 'iron', 10, 0.24),
  cyl(0, 0, 0.1, 0.06, 0.62, 'steel', 8),
  cyl(0, 0, 0.72, 0.1, 0.14, 'sky', 10),
  ...[0.32, 0.46, 0.6].map((z, i) => cyl(0, 0, z, 0.22 - i * 0.05, 0.03, 'brass', 12)),
]
