import { box, corners, type Color } from '../kit.ts'

export const armchair = (width = 0.7, color: Color = 'green') => [
  box(0, 0, 0.06, width, 0.62, 0.22, color),
  box(0, 0.25, 0.27, width, 0.14, 0.45, color),
  box(0, -0.06, 0.275, width - 0.2, 0.46, 0.08, 'cream'),
  ...[-1, 1].map((x) => box(x * (width / 2 - 0.06), -0.03, 0.27, 0.14, 0.54, 0.2, color)),
  ...corners(width - 0.1, 0.5).map(([x, y]) => box(x, y, 0, 0.07, 0.07, 0.07, 'wood_dark')),
]
