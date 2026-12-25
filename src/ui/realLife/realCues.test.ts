import { describe, expect, it } from 'vitest'
import { realCuesBetween } from './realCues'
import { crewmate, meeting, realSnapshot } from './snapshot.fixture'

const playing = realSnapshot({ phase: 'playing', own: crewmate })

describe('sounds of a real-life round', () => {
  it('rings when everyone is called', () => {
    expect(realCuesBetween(playing, realSnapshot({ phase: 'gathering' }))).toEqual(['meeting'])
  })

  it('stays silent for a victim, whose phone would point at the killer', () => {
    expect(realCuesBetween(playing, { ...playing, own: { ...crewmate, fate: 'fallen' } })).toEqual([])
  })

  it('rings for a victim whom nobody comes to touch', () => {
    expect(realCuesBetween(playing, { ...playing, own: { ...crewmate, fate: 'fallen', rings: true } })).toEqual(['death'])
  })

  it('rings for a lover who dies during a vote, but lets the end of the round be heard', () => {
    const dead = { ...playing, own: { ...crewmate, fate: 'ghost' as const, rings: true } }
    expect(realCuesBetween(playing, dead)).toEqual(['death'])
    expect(realCuesBetween(playing, { ...dead, phase: 'ended' })).toEqual(['defeat'])
  })

  it('sounds for a pause and for its end', () => {
    const paused = { ...playing, pause: { by: 'p1' } }
    expect(realCuesBetween(playing, paused)).toEqual(['alarm'])
    expect(realCuesBetween(paused, { ...playing, phase: 'scatter' })).toEqual(['start'])
    expect(realCuesBetween(paused, { ...playing, phase: 'lobby' })).toEqual([])
  })

  it('ends quietly on a device without a place', () => {
    const neutral = { ...playing, own: null }
    expect(realCuesBetween(neutral, { ...neutral, phase: 'ended' })).toEqual([])
  })

  it('tells that the vote opens, and its result', () => {
    const [talk, vote, result] = [
      meeting({ stage: 'discussion' }),
      meeting(),
      meeting({ stage: 'result', result: { votes: {}, ejected: null, role: null } }),
    ].map((view) => realSnapshot({ phase: 'meeting', meeting: view }))
    expect(realCuesBetween(talk!, vote!)).toEqual(['voting'])
    expect(realCuesBetween(vote!, result!)).toEqual(['ejection'])
  })
})
