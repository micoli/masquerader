import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STATION_IDS } from '../shared/realLife/codes'
import { realGames } from './realGame'

const station = STATION_IDS[0]!
const entry = { room: 'Kitchen', use: 'emergency' } as const

describe('survey kept on the device of the host', () => {
  beforeEach(() => {
    const kept = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => kept.set(key, value),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('is offered again for the next game, whoever made it', () => {
    const evening = realGames.create()
    evening.add('host', 'Host', { name: 'Host', token: 'a' })
    evening.add('player-1', 'Ann', { name: 'Ann', token: 'b' })
    evening.claimHost('host')
    evening.controls.nameSurveyor('player-1')
    evening.act('player-1', { kind: 'survey', station, entry })
    expect(realGames.create().world.survey).toEqual({ [station]: entry })
  })
})
