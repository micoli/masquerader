import { describe, expect, it } from 'vitest'
import { World } from '../shared/core/world'
import { compressedTransport, packSnapshot, unpackSnapshot } from './compressedTransport'
import { LocalHub, type Message, type Transport } from './session'

const snapshot = () => {
  const world = new World()
  world.add('a', 'Ann', false)
  world.add('b', 'Bob', false)
  return JSON.parse(JSON.stringify(world.snapshotFor('a')))
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

const listening = (transport: Transport, received: Message[] = [], left: string[] = []) => {
  transport.listen({ message: (message) => received.push(message), peerJoin: () => {}, peerLeave: (peerId) => left.push(peerId) })
  return received
}

const join = { type: 'join', name: 'Bob', token: 't' } as Message

describe('compressed snapshots', () => {
  it('round-trips a snapshot', async () => {
    const original = snapshot()
    expect(await unpackSnapshot(await packSnapshot(original))).toEqual(original)
  })

  it('packs for a guest that claimed the codec, unchanged and in order', async () => {
    const hub = new LocalHub()
    const host = compressedTransport(hub.connect('host'), { send: true })
    const guest = compressedTransport(hub.connect('guest'), { send: false })
    listening(host)
    const received = listening(guest)
    await guest.send(join, 'host')
    await settle()

    const first = snapshot()
    const second = { ...first, progress: 0.5 }
    await host.send({ type: 'snapshot', snapshot: first, successor: null }, 'guest')
    await host.send({ type: 'snapshot', snapshot: second, successor: null }, 'guest')
    host.send({ type: 'full' }, 'guest')
    await settle()

    expect(received.map((message) => message.type)).toEqual(['snapshot', 'snapshot', 'full'])
    expect(received[0]).toEqual({ type: 'snapshot', snapshot: first, successor: null })
    expect(received[1]).toEqual({ type: 'snapshot', snapshot: second, successor: null })
    expect((await packSnapshot(first)).length).toBeLessThan(JSON.stringify(first).length / 2)
  })

  it('sends plain snapshots to a guest of an older build', async () => {
    const hub = new LocalHub()
    const host = compressedTransport(hub.connect('host'), { send: true })
    listening(host)
    const old = hub.connect('old')
    const received = listening(old)
    old.send(join, 'host')
    await settle()

    const plain = snapshot()
    await host.send({ type: 'snapshot', snapshot: plain, successor: null }, 'old')
    await settle()
    expect(received).toEqual([{ type: 'snapshot', snapshot: plain, successor: null }])
  })

  it('sends plain snapshots when sending is off, and forgets a guest that left', async () => {
    const hub = new LocalHub()
    const left: string[] = []
    const off = compressedTransport(hub.connect('host'), { send: false })
    listening(off, [], left)
    const guest = compressedTransport(hub.connect('guest'), { send: false })
    const received = listening(guest)
    await guest.send(join, 'host')
    await settle()
    const plain = snapshot()
    await off.send({ type: 'snapshot', snapshot: plain, successor: null }, 'guest')
    await settle()
    expect(received).toEqual([{ type: 'snapshot', snapshot: plain, successor: null }])

    hub.disconnect('guest')
    await settle()
    expect(left).toEqual(['guest'])
  })

  it('announces the codec in the join message', async () => {
    const hub = new LocalHub()
    const seen = listening(hub.connect('host'))
    await compressedTransport(hub.connect('guest'), { send: false }).send(join, 'host')
    await settle()
    expect(seen).toEqual([{ ...join, snapshots: 'gzip' }])
  })
})
