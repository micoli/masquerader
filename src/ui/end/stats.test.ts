import { describe, expect, it } from 'vitest'
import type { PlayerSummary } from '../../shared/core/types'
import { formatDuration, statValue } from './stats'

const player = { survival: 125.7, distance: 41.6, steps: 3, totalSteps: 5, score: 73, votes: 2, rightVotes: 1, kills: 2 } as PlayerSummary

describe('end screen stats', () => {
  it('formats durations as minutes and seconds', () => {
    expect(formatDuration(0)).toBe('0:00')
    expect(formatDuration(462.9)).toBe('7:42')
  })

  it('formats each statistic', () => {
    expect(statValue('survival', player)).toBe('2:05')
    expect(statValue('distance', player)).toBe('42 m')
    expect(statValue('score', player)).toBe('73')
    expect(statValue('tasks', player)).toBe('3/5')
    expect(statValue('rightVotes', player)).toBe('1/2')
    expect(statValue('kills', player)).toBe('2')
  })
})
