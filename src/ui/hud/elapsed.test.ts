import { describe, expect, it } from 'vitest'
import { formatElapsed } from './elapsed'

describe('elapsed time', () => {
  it('shows minutes and padded seconds', () => {
    expect(formatElapsed(0)).toBe('0:00')
    expect(formatElapsed(42_900)).toBe('0:42')
    expect(formatElapsed(605_000)).toBe('10:05')
  })

  it('never goes negative', () => {
    expect(formatElapsed(-3000)).toBe('0:00')
  })
})
