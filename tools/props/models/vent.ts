import { box, corners } from '../kit.ts'

// A trapdoor to the secret passages, flush with the floor.
export const vent = () => [
  box(0, 0, 0, 0.9, 0.9, 0.03, 'iron'),
  box(0, 0, 0.012, 0.76, 0.76, 0.025, 'black'),
  ...[-0.26, -0.09, 0.09, 0.26].map((y) => box(0, y, 0.025, 0.76, 0.07, 0.025, 'steel')),
  ...corners(0.8, 0.8).map(([x, y]) => box(x, y, 0.02, 0.06, 0.06, 0.035, 'brass')),
]
