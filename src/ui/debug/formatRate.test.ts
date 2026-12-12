import { describe, expect, it } from 'vitest'
import { formatRate } from './formatRate'

describe('rate format', () => {
  it('always shows kilobytes per second', () => {
    expect(formatRate(0)).toBe('0.0 kB/s')
    expect(formatRate(512)).toBe('0.5 kB/s')
    expect(formatRate(1536)).toBe('1.5 kB/s')
    expect(formatRate(30 * 1024)).toBe('30.0 kB/s')
  })
})
