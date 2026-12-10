import type { Part } from '../mesh.ts'
import { box, type Color } from '../kit.ts'

const BOOK_COLORS: Color[] = ['red', 'blue', 'green', 'cream', 'gold']

const books = (level: number, z: number) => {
  const parts: Part[] = []
  let x = -0.4
  for (let k = 0; k < 10; k++) {
    const width = 0.055 + 0.02 * ((k + level) % 3)
    if (x + width > 0.4) break
    parts.push(box(x + width / 2, 0.02, z, width, 0.22, 0.22 + 0.025 * ((k * 5 + level) % 3), BOOK_COLORS[(k + 2 * level) % 5]!))
    x += width + 0.012
  }
  return parts
}

export const bookshelf = () => [
  box(0, 0.16, 0, 0.96, 0.05, 1.15, 'wood_dark'),
  ...[-0.47, 0.47].map((x) => box(x, 0.02, 0, 0.06, 0.32, 1.15, 'wood')),
  ...[0.04, 0.4, 0.76].flatMap((z, level) => [box(0, 0.02, z - 0.04, 0.9, 0.3, 0.045, 'wood'), ...books(level, z)]),
  box(0, 0.02, 1.12, 1.0, 0.36, 0.06, 'wood'),
]
