import { describe, expect, it } from 'vitest'
import type { PlayerInfo } from '../../shared/core/types'
import { sortRoster } from './sortRoster'

const player = (name: string, bot = false) => ({ id: name, name, bot }) as PlayerInfo

describe('sortRoster', () => {
  it('lists humans first, then bots, each in alphabetical order', () => {
    const roster = [player('Pierrot', true), player('zoé'), player('Arlequin', true), player('Élise'), player('bob')]
    expect(sortRoster(roster).map((p) => p.name)).toEqual(['bob', 'Élise', 'zoé', 'Arlequin', 'Pierrot'])
  })

  it('leaves the original list untouched', () => {
    const roster = [player('b'), player('a')]
    sortRoster(roster)
    expect(roster.map((p) => p.name)).toEqual(['b', 'a'])
  })
})
