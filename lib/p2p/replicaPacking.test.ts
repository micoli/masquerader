import { describe, expect, it } from 'vitest'
import { packReplica, unpackReplica } from './replicaPacking'
import type { Protocol, Replica } from './protocol'

type Test = Protocol & { save: { cells: string[] } }

describe('replica packing', () => {
  it('shrinks a replica and gives it back unchanged', async () => {
    const replica: Replica<Test> = {
      epoch: 2,
      game: { cells: Array.from({ length: 400 }, (_, i) => `cell-${i % 7}`) },
      seats: [['token', { id: 'host', name: 'Host' }]],
      joined: 0,
    }
    const packed = await packReplica(replica)
    expect(packed.length).toBeLessThan(JSON.stringify(replica).length / 3)
    expect(await unpackReplica<Test>(packed)).toEqual(replica)
  })

  it('reads a replica written by the previous build, which called the game `world`', async () => {
    const legacy = { epoch: 1, world: { cells: ['a'] }, seats: [], joined: 0 }
    const stream = new Blob([JSON.stringify(legacy)]).stream().pipeThrough(new CompressionStream('gzip'))
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
    const packed = btoa(String.fromCharCode(...bytes))
    expect((await unpackReplica<Test>(packed)).game).toEqual({ cells: ['a'] })
  })
})
