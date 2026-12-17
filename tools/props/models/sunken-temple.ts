import { box, cyl } from '../kit.ts'
import { move, rotate } from '../mesh.ts'

export const reliquary = () => [
  box(0, 0, 0.05, 0.7, 0.5, 0.45, 'stone_dark'),
  box(0, 0, 0.5, 0.74, 0.54, 0.12, 'stone', [0.8, 0.8]),
  box(0, -0.265, 0.2, 0.4, 0.03, 0.28, 'black'),
  box(0, -0.29, 0.32, 0.1, 0.025, 0.1, 'gold'),
  ...[-1, 1].map((side) => cyl(side * 0.3, -0.2, 0.62, 0.025, 0.2, 'flame', 6, 0.005)),
]

export const organ = () => [
  box(0, 0.2, 0, 1.0, 0.3, 0.7, 'wood_dark'),
  ...Array.from({ length: 7 }, (_, i) => cyl(-0.42 + i * 0.14, 0.28, 0.7, 0.04, 0.5 + (i % 3) * 0.25, 'stone', 8)),
  box(0, -0.05, 0.45, 0.9, 0.3, 0.05, 'black'),
  ...Array.from({ length: 8 }, (_, i) => box(-0.35 + i * 0.1, -0.1, 0.5, 0.08, 0.18, 0.02, 'cream')),
]

export const cauldron = () => [
  cyl(0, 0, 0.18, 0.36, 0.4, 'iron', 12, 0.3),
  cyl(0, 0, 0.55, 0.3, 0.03, 'leaf', 12),
  ...[-0.25, 0, 0.25].map((a) => box(a, 0.25 * Math.abs(a), 0, 0.05, 0.05, 0.2, 'iron')),
  ...[0, 120, 240].flatMap((angle) => [
    move(
      rotate(box(0, 0, 0, 0.04, 0.04, 0.2, 'wood_dark'), angle, 'Z'),
      0.18 * Math.cos((angle * Math.PI) / 180),
      0.18 * Math.sin((angle * Math.PI) / 180),
      0,
    ),
  ]),
  cyl(0.05, 0, 0.58, 0.07, 0.1, 'flame', 8, 0.01),
]

export const idol = () => [
  box(0, 0, 0, 0.6, 0.6, 0.12, 'stone_dark'),
  cyl(0, 0, 0.12, 0.22, 0.5, 'stone', 8, 0.16),
  cyl(0, 0, 0.62, 0.2, 0.28, 'leaf', 8, 0.12),
  ...[-0.09, 0.09].map((x) => box(x, -0.18, 0.74, 0.05, 0.03, 0.05, 'flame')),
  ...[-0.14, -0.05, 0.05, 0.14].map((x) => box(x, -0.2, 0.46, 0.04, 0.03, 0.2, 'leaf', [0.3, 0.3])),
]

export const basin = () => [
  cyl(0, 0, 0, 0.28, 0.45, 'stone_dark', 10, 0.2),
  cyl(0, 0, 0.45, 0.42, 0.14, 'stone', 12),
  cyl(0, 0, 0.55, 0.36, 0.03, 'blue', 12),
]

export const ritualCircle = () => [
  cyl(0, 0, 0.005, 0.95, 0.012, 'red', 20),
  cyl(0, 0, 0.012, 0.86, 0.012, 'black', 20),
  ...[0, 60, 120].map((angle) => rotate(box(0, 0, 0.02, 1.6, 0.05, 0.012, 'red'), angle, 'Z')),
]

export const tentacle = () => [
  ...Array.from({ length: 5 }, (_, i) =>
    move(
      box(0, 0, i * 0.22, 0.34 - i * 0.05, 0.34 - i * 0.05, 0.24, i % 2 ? 'leaf' : 'rug_green', [0.85, 0.85]),
      0.05 * Math.sin(i * 1.6),
      0.04 * Math.cos(i),
      0,
    ),
  ),
  ...[0, 1, 2].flatMap((i) => [box(0.1, -0.1 + i * 0.01, 0.1 + i * 0.26, 0.05, 0.03, 0.05, 'cream')]),
]

export const obelisk = () => [
  box(0, 0, 0, 0.6, 0.6, 0.12, 'stone_dark'),
  cyl(0, 0, 0.12, 0.2, 1.3, 'stone_dark', 4, 0.1),
  ...[0.4, 0.7, 1.0].map((z) => box(0, -0.12, z, 0.08, 0.02, 0.1, 'flame')),
]
