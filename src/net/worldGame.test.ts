import { packReplica, unpackReplica } from '@micoli/p2p-game'
import { describe, expect, it } from 'vitest'
import { World } from '../shared/core/world'
import type { Replica } from './transport'
import { WorldGame, worldGames } from './worldGame'

const tenPlayers = () => {
  const game = new WorldGame()
  game.add('host', 'Host', { name: 'Host', token: 'host-token' })
  for (let i = 0; i < 9; i++) game.world.addBot()
  game.world.start()
  return game
}

describe('world as a game for the peer-to-peer module', () => {
  it('fits the replica of a ten-player round in a single network frame', async () => {
    const replica: Replica = { epoch: 2, game: tenPlayers().save(), seats: [['token', { id: 'host', name: 'Host' }]], joined: 0 }
    const packed = await packReplica(replica)
    expect(packed.length).toBeLessThan(JSON.stringify(replica).length / 3)
    expect(packed.length).toBeLessThan(64 * 1024)
    expect(await unpackReplica(packed)).toEqual(JSON.parse(JSON.stringify(replica)))
  })

  it('restores the round it saved', () => {
    const restored = worldGames.restore(tenPlayers().save())
    expect(restored.world).toBeInstanceOf(World)
    expect(restored.world.phase).toBe('playing')
  })
})
