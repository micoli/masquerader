import { describe, expect, it } from 'vitest'
import type { PlayerLink } from './session'
import { Throughput } from './throughput'

const link = (bytesSent: number, bytesReceived: number): PlayerLink => ({
  peerId: 'p1',
  playerId: 'player-1',
  hops: 1,
  direct: true,
  bytesSent,
  bytesReceived,
})

describe('throughput', () => {
  it('has no rate before a second sample', () => {
    expect(new Throughput().sample([link(1000, 500)], 0)[0]).toMatchObject({ sentPerSecond: 0, receivedPerSecond: 0 })
  })

  it('divides the bytes carried since the last sample by the time elapsed', () => {
    const throughput = new Throughput()
    throughput.sample([link(1000, 500)], 0)
    expect(throughput.sample([link(4000, 700)], 2000)[0]).toMatchObject({ sentPerSecond: 1500, receivedPerSecond: 100 })
  })

  it('keeps the route of the link', () => {
    expect(new Throughput().sample([{ ...link(0, 0), hops: 3, direct: false }], 0)[0]).toMatchObject({ hops: 3, direct: false })
  })

  it('does not report a negative rate when a connection restarts', () => {
    const throughput = new Throughput()
    throughput.sample([link(5000, 5000)], 0)
    expect(throughput.sample([link(100, 100)], 1000)[0]).toMatchObject({ sentPerSecond: 0, receivedPerSecond: 0 })
  })
})
