import { box, cyl } from '../kit.ts'

export const makeupMirror = () => [
  box(0, 0, 0.42, 0.9, 0.5, 0.05, 'wood'),
  box(0, 0, 0, 0.8, 0.4, 0.42, 'wood_dark'),
  box(0, 0.2, 0.47, 0.7, 0.06, 0.55, 'wood_light'),
  box(0, 0.165, 0.52, 0.6, 0.02, 0.45, 'glass'),
  ...[-0.34, -0.17, 0, 0.17, 0.34].flatMap((x) => [cyl(x, 0.16, 1.0, 0.03, 0.04, 'flame', 6)]),
  box(0.2, -0.05, 0.47, 0.12, 0.1, 0.03, 'red'),
  cyl(-0.25, -0.05, 0.47, 0.04, 0.1, 'cream', 6),
]
