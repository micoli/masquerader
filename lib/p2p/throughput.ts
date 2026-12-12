import type { PlayerLink } from './session'

export interface LinkRate {
  playerId: string
  hops: number
  direct: boolean
  sentPerSecond: number
  receivedPerSecond: number
}

// Turns the running byte counts of each link into bytes per second between two samples.
export class Throughput {
  private previous = new Map<string, { at: number; sent: number; received: number }>()

  sample(links: PlayerLink[], now: number): LinkRate[] {
    const current = new Map<string, { at: number; sent: number; received: number }>()
    const rates = links.map((link) => {
      current.set(link.peerId, { at: now, sent: link.bytesSent, received: link.bytesReceived })
      const before = this.previous.get(link.peerId)
      const seconds = before ? (now - before.at) / 1000 : 0
      const perSecond = (now: number, was: number | undefined) => (seconds > 0 && was !== undefined ? Math.max(0, now - was) / seconds : 0)
      return {
        playerId: link.playerId,
        hops: link.hops,
        direct: link.direct,
        sentPerSecond: perSecond(link.bytesSent, before?.sent),
        receivedPerSecond: perSecond(link.bytesReceived, before?.received),
      }
    })
    this.previous = current
    return rates
  }
}
