import { box } from '../kit.ts'

export const porthole = () => [
  box(0, 0, 0, 0.5, 0.06, 0.5, 'brass'),
  box(0, -0.035, 0.07, 0.36, 0.02, 0.36, 'sky'),
  box(0, -0.05, 0.07, 0.36, 0.01, 0.05, 'glass'),
  ...[0, 0.45].map((z) => box(0, -0.045, z, 0.06, 0.03, 0.05, 'iron')),
]
