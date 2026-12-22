import { describe, expect, it } from 'vitest'
import { FrameLimiter } from './frameLimiter'

const drawnInASecond = (refreshRate: number) => {
  const limiter = new FrameLimiter(30)
  return Array.from({ length: refreshRate }, (_, i) => limiter.isDue((i * 1000) / refreshRate)).filter(Boolean).length
}

describe('FrameLimiter', () => {
  it.each([60, 120])('draws 30 frames a second on a %i Hz display', (refreshRate) => {
    expect(drawnInASecond(refreshRate)).toBe(30)
  })

  it('draws every frame of a display slower than the limit', () => {
    expect(drawnInASecond(24)).toBe(24)
  })
})
