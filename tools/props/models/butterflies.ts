import { box, cyl, corners, table, type Color } from '../kit.ts'

const butterfly = (x: number, y: number, z: number, color: Color) => [
  box(x - 0.045, y, z, 0.07, 0.015, 0.06, color),
  box(x + 0.045, y, z, 0.07, 0.015, 0.06, color),
  box(x, y, z - 0.01, 0.015, 0.02, 0.08, 'black'),
]

export const butterflies = () => [
  ...table(0.6, 0.6, 0.42),
  box(0, 0, 0.485, 0.46, 0.46, 0.03, 'brass'),
  ...corners(0.42, 0.42).map(([x, y]) => box(x, y, 0.5, 0.025, 0.025, 0.46, 'brass')),
  cyl(0, 0, 0.95, 0.31, 0.18, 'brass', 4, 0.02),
  ...butterfly(-0.08, -0.06, 0.62, 'blue'),
  ...butterfly(0.09, 0.03, 0.76, 'flame'),
  ...butterfly(-0.02, 0.1, 0.85, 'red'),
]
