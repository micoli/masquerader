import { box, corners } from '../kit.ts'

export const bed = () => [
  box(0, 0, 0.1, 1.9, 0.9, 0.12, 'wood'),
  ...corners(1.8, 0.8).map(([x, y]) => box(x, y, 0, 0.09, 0.09, 0.16, 'wood_dark')),
  box(0, 0, 0.22, 1.8, 0.8, 0.14, 'cream'),
  box(0.22, 0, 0.36, 1.35, 0.84, 0.05, 'red'),
  box(-0.58, 0, 0.36, 0.3, 0.7, 0.07, 'white'),
  box(-0.93, 0, 0.1, 0.07, 0.94, 0.62, 'wood_dark'),
  box(0.93, 0, 0.1, 0.05, 0.94, 0.3, 'wood_dark'),
]
