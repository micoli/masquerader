import { describe, expect, it } from 'vitest'
import type { Snapshot } from '../shared/core/types'
import { RealWorld } from '../shared/realLife/realWorld'
import { idsOf, playing } from '../shared/realLife/realWorld.fixture'
import { endAttributes, gameAttributes, roundAttributes } from './gameAttributes'
import { usageOf } from './realUsage'

// The last impostor leaves.
const ended = (world: RealWorld): RealWorld => {
  const [impostor] = idsOf(world, 'impostor')
  world.host = ''
  world.disconnect(impostor!)
  world.remove(impostor!)
  return world
}

const NAMES = ['Zelda', 'Ygor', 'Xavier', 'Wanda']

describe('usage of a real-life game', () => {
  it('counts how a round ended', () => {
    const world = playing(4)
    const { winner, summary } = usageOf(ended(world).snapshotFor('p0'))
    expect(endAttributes({ winner, summary } as Snapshot)).toMatchObject({ winner: 'crewmate', cause: 'desertion' })
  })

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
