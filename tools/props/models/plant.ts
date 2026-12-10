import { cyl } from '../kit.ts'

export const plant = () => [
  cyl(0, 0, 0, 0.14, 0.26, 'pot', 8, 0.2),
  cyl(0, 0, 0.25, 0.17, 0.02, 'wood_dark', 8),
  ...Array.from({ length: 7 }, (_, k) => {
    const angle = (k * 2 * Math.PI) / 7
    return cyl(Math.cos(angle) * 0.13, Math.sin(angle) * 0.13, 0.28 + 0.07 * (k % 3), 0.12, 0.34, 'leaf', 5, 0.01)
  }),
  cyl(0, 0, 0.4, 0.13, 0.48, 'leaf', 6, 0.01),
]
