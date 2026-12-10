import { describe, expect, it } from 'vitest'
import { World } from '../shared/core/world'
import { packReplica, unpackReplica } from './replicaPacking'
import type { Replica } from './transport'

describe('replica packing', () => {
  it('shrinks a replica and gives it back unchanged', async () => {
    const world = new World()
    world.add('host', 'Host')
    for (let i = 0; i < 9; i++) world.addBot()
    world.start()
    const replica: Replica = { epoch: 2, world: world.save(), seats: [['token', { id: 'host', name: 'Host' }]], joined: 0 }
    const packed = await packReplica(replica)
    expect(packed.length).toBeLessThan(JSON.stringify(replica).length / 3)
    expect(await unpackReplica(packed)).toEqual(JSON.parse(JSON.stringify(replica)))
  })
})
