import { box, corners } from '../kit.ts'

export const chair = () => [
  box(0, 0, 0.28, 0.42, 0.42, 0.06, 'wood'),
  box(0, 0, 0.335, 0.36, 0.36, 0.03, 'red'),
  ...corners(0.34, 0.34).map(([x, y]) => box(x, y, 0, 0.055, 0.055, 0.29, 'wood_dark')),
  ...[-0.17, 0.17].map((x) => box(x, 0.18, 0.33, 0.055, 0.055, 0.46, 'wood_dark')),
  box(0, 0.18, 0.56, 0.38, 0.045, 0.2, 'wood'),
]
