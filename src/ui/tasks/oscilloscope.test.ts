import { describe, expect, it } from 'vitest'
import { cycle, matches, randomPuzzle, trace, valueLabel } from './oscilloscope'

describe('oscilloscope', () => {
  it('cycles back to the first value after the fourth', () => {
    let signal = { frequency: 0, amplitude: 0, phase: 0 }
    for (let i = 0; i < 4; i++) signal = cycle(signal, 'phase')
    expect(signal).toEqual({ frequency: 0, amplitude: 0, phase: 0 })
    expect(cycle(signal, 'frequency').frequency).toBe(1)
  })

  it('starts differing from the target on every indicator', () => {
    for (let i = 0; i < 200; i++) {
      const { target, start } = randomPuzzle()
      expect(start.frequency).not.toBe(target.frequency)
      expect(start.amplitude).not.toBe(target.amplitude)
      expect(start.phase).not.toBe(target.phase)
      expect(matches(start, target)).toBe(false)
    }
  })

  it('is solved by cycling each indicator up to three times', () => {
    const { target, start } = randomPuzzle()
    let signal = start
    for (const indicator of ['frequency', 'amplitude', 'phase'] as const) {
      while (signal[indicator] !== target[indicator]) signal = cycle(signal, indicator)
    }
    expect(matches(signal, target)).toBe(true)
  })

  it('draws the amplitude and the phase', () => {
    const peak = Math.max(...trace({ frequency: 0, amplitude: 3, phase: 0 }, 401))
    expect(peak).toBeCloseTo(1, 2)
    expect(trace({ frequency: 0, amplitude: 3, phase: 2 }, 401)[100]).toBeCloseTo(
      -trace({ frequency: 0, amplitude: 3, phase: 0 }, 401)[100]!,
      5,
    )
    expect(Math.max(...trace({ frequency: 3, amplitude: 0, phase: 0 }, 401))).toBeCloseTo(0.25, 2)
  })

  it('moves the signal to the right as the offset grows', () => {
    const signal = { frequency: 0, amplitude: 3, phase: 0 }
    const before = trace(signal, 401)
    const after = trace(signal, 401, 0.25)
    expect(after[200]).toBeCloseTo(before[100]!, 5)
    expect(trace(signal, 401, 1)[37]).toBeCloseTo(before[37]!, 5)
  })

  it('labels the values with their unit', () => {
    const signal = { frequency: 3, amplitude: 1, phase: 3 }
    expect(valueLabel('frequency', signal)).toBe('4 Hz')
    expect(valueLabel('amplitude', signal)).toBe('50 %')
    expect(valueLabel('phase', signal)).toBe('270°')
  })
})
