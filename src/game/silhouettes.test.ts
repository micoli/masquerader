import { describe, expect, it } from 'vitest'
import { SILHOUETTES } from '../shared/core/identity'
import { CLOTHES, PALETTE_COLUMNS, PALETTE_ROWS } from './silhouettes'

describe('silhouettes', () => {
  it('name two distinct clothes cells of the palette for every silhouette', () => {
    expect(Object.keys(CLOTHES).sort()).toEqual([...SILHOUETTES].sort())
    Object.values(CLOTHES).forEach(({ main, second }) => {
      expect(main).not.toBe(second)
      ;[main, second].forEach((cell) => expect(cell).toBeGreaterThanOrEqual(0))
      ;[main, second].forEach((cell) => expect(cell).toBeLessThan(PALETTE_COLUMNS * PALETTE_ROWS))
    })
  })
})
