import { describe, expect, it } from 'vitest'
import { RealWorld } from '../shared/realLife/realWorld'
import { gameAttributes, roundAttributes } from './gameAttributes'
import { usageOf } from './realUsage'

const NAMES = ['Zelda', 'Ygor', 'Xavier', 'Wanda']

describe('usage of a real-life game', () => {
  it('counts the players and carries no name', () => {
    const world = new RealWorld()
    NAMES.forEach((name, index) => world.add(`p${index}`, name))
    const usage = usageOf(world.snapshotFor('p0'))
    const sent = JSON.stringify([usage, gameAttributes(usage, true), roundAttributes(usage, false)])
    expect(gameAttributes(usage, true)).toEqual({ role: 'host', building: 'real-life', phase: 'lobby', players: '4-5' })
    expect(roundAttributes(usage, false)).toMatchObject({ humans: 4, bots: 0 })
    NAMES.forEach((name) => expect(sent).not.toContain(name))
  })
})
