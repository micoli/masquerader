import { box, type Color, cyl, table } from '../kit.ts'

const cathodeRay = (casing: Color, picture: Color, knobs: Color) => [
  ...table(0.7, 0.5, 0.36),
  box(0, 0.03, 0.43, 0.56, 0.36, 0.44, casing),
  box(-0.05, -0.155, 0.49, 0.38, 0.015, 0.32, picture),
  ...[0.55, 0.65].map((z) => cyl(0.21, -0.16, z, 0.025, 0.05, knobs, 8)),
]

export const screen = () => cathodeRay('wood_dark', 'glass', 'brass')

export const greenScreen = () => cathodeRay('stone_dark', 'rug_green', 'copper')

export const flatScreen = () => [
  ...table(0.7, 0.5, 0.36, 'steel'),
  box(0, 0.02, 0.43, 0.22, 0.16, 0.025, 'black'),
  box(0, 0.05, 0.455, 0.05, 0.04, 0.09, 'black'),
  box(0, 0.03, 0.54, 0.74, 0.05, 0.44, 'black'),
  box(0, -0.002, 0.57, 0.68, 0.015, 0.38, 'sky'),
]

export const camera = () => [
  box(0, 0.06, 0.08, 0.08, 0.1, 0.06, 'iron'),
  box(0, -0.06, 0.02, 0.16, 0.24, 0.14, 'steel'),
  box(0, -0.19, 0.05, 0.09, 0.03, 0.09, 'black'),
]
