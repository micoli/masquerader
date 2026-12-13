import { box, type Color, cyl } from '../kit.ts'

export const painting = (sky: Color, ground: Color, motif: 'portrait' | 'landscape') => {
  const frame = [
    box(0, 0, 0, 0.74, 0.05, 0.52, 'gold'),
    box(0, -0.028, 0.06, 0.62, 0.012, 0.4, sky),
    box(0, -0.036, 0.06, 0.62, 0.012, 0.15, ground),
  ]
  if (motif === 'portrait')
    return [
      ...frame,
      box(0, -0.044, 0.08, 0.26, 0.012, 0.16, 'red'),
      box(0, -0.052, 0.23, 0.17, 0.012, 0.18, 'skin'),
      box(0, -0.06, 0.31, 0.2, 0.012, 0.035, 'black'),
    ]
  return [
    ...frame,
    cyl(0.16, -0.04, 0.34, 0.01, 0.01, 'gold'),
    box(0.17, -0.044, 0.31, 0.1, 0.012, 0.1, 'flame'),
    box(-0.12, -0.046, 0.19, 0.22, 0.012, 0.13, 'leaf', [0.25, 1]),
  ]
}
