import { describe, expect, it } from 'vitest'
import { CODE_DIGITS, CODE_LENGTH, encode, randomCode } from './morse'

describe('morse', () => {
  it('encodes with the standard digits', () => {
    expect(encode(1).join('')).toBe('.----')
    expect(encode(5).join('')).toBe('.....')
    expect(encode(0).join('')).toBe('-----')
  })

  it('gives every digit a distinct five signal code', () => {
    const codes = Array.from({ length: 10 }, (_, digit) => encode(digit).join(''))
    expect(new Set(codes).size).toBe(10)
    codes.forEach((code) => expect(code).toHaveLength(5))
  })

  it('draws a code of the right length', () => {
    const code = randomCode()
    expect(code).toHaveLength(CODE_LENGTH)
    code.forEach((digit) => expect(CODE_DIGITS).toContain(digit))
  })
})
