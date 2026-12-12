import type { Protocol, Replica, Transport, VoiceRoute } from './protocol'
import { unpackReplica } from './replicaPacking'
import type { PlayerLink, Session, SessionState } from './session'

export const HOST_GRACE_MS = 10_000

export interface GuestEvents<P extends Protocol> {
  // The host stayed unreachable and this guest is its successor: it should resume the game as host.
  promoted?: (replica: Replica<P>, selfId: string) => void
}

export class GuestSession<P extends Protocol> implements Session<P> {
  private hostId: string | null = null
  private hostPlayerId = 'host'
  private epoch = 0
  private selfPeer: string | null = null
  private successorPeer: string | null = null
  private replica: Replica<P> | null = null
  private unpacking = 0
  private timer: ReturnType<typeof setTimeout> | undefined
  private awaySince: number | undefined
  private state: SessionState<P['snapshot']> = { snapshot: null, error: null }
  private readonly listeners = new Set<(state: SessionState<P['snapshot']>) => void>()
  private readonly voiceListeners = new Set<(route: VoiceRoute) => void>()
  private voice: VoiceRoute = { listeners: [], speakers: {} }

  constructor(
    private readonly transport: Transport<P>,
    arrival: P['arrival'],
    private readonly events: GuestEvents<P> = {},
  ) {
    void transport.selfId().then((peerId) => (this.selfPeer = peerId))
    transport.listen({
      peerJoin: () => {},
      peerLeave: (peerId) => {
        if (peerId === this.hostId) return this.hostAway()
        if (peerId !== this.successorPeer) return
        this.successorPeer = null
        if (!this.hostId) this.lost()
      },
      message: (message, from) => {
        if (message.type === 'host') {
          if (message.epoch < this.epoch) return
          this.epoch = message.epoch
          this.hostId = from
          this.hostPlayerId = message.playerId ?? 'host'
          this.awaySince = undefined
          clearTimeout(this.timer)
          if (this.state.error === 'hostAway') this.publish({ ...this.state, error: null })
          return transport.send({ type: 'join', ...arrival }, from)
        }
        if (from !== this.hostId) return
        if (message.type === 'full') return this.publish({ snapshot: null, error: 'full' })
        if (message.type === 'replaced') return this.publish({ snapshot: null, error: 'replaced' })
        if (message.type === 'replica') return this.keep(message.packed)
        if (message.type === 'snapshot') {
          this.successorPeer = message.successor
          return this.publish({ snapshot: message.snapshot, error: null })
        }
        if (message.type === 'voice') this.routeVoice(message.route)
      },
    })
  }

  subscribe(listener: (state: SessionState<P['snapshot']>) => void) {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  subscribeVoice(listener: (route: VoiceRoute) => void) {
    this.voiceListeners.add(listener)
    listener(this.voice)
    return () => void this.voiceListeners.delete(listener)
  }

  sendInput(input: P['input']): void {
    if (!this.hostId) return
    this.transport.send({ type: 'input', input }, this.hostId)
  }

  act(action: P['action']): void {
    if (!this.hostId) return
    this.transport.send({ type: 'action', action }, this.hostId)
  }

  latency(): Promise<number | null> {
    if (!this.hostId || !this.transport.ping) return Promise.resolve(null)
    return this.transport.ping(this.hostId).catch(() => null)
  }

  async links(): Promise<PlayerLink[]> {
    const links = (await this.transport.links?.()) ?? []
    return links.filter((link) => link.peerId === this.hostId).map((link) => ({ ...link, playerId: this.hostPlayerId }))
  }

  leave() {
    clearTimeout(this.timer)
    return this.transport.leave()
  }

  // Replicas unpack out of order; only the latest one received is kept.
  private keep(packed: string): void {
    const order = ++this.unpacking
    void unpackReplica<P>(packed).then((replica) => {
      if (order === this.unpacking) this.replica = replica
    })
  }

  // The game freezes for everyone while the host may still come back.
  private hostAway(): void {
    this.hostId = null
    this.awaySince ??= Date.now()
    this.routeVoice({ listeners: [], speakers: {} })
    if (!this.successorPeer) return this.lost()
    this.publish({ ...this.state, error: 'hostAway' })
    this.timer = setTimeout(() => this.takeOver(), HOST_GRACE_MS)
  }

  private takeOver(): void {
    const selfId = this.state.snapshot?.selfId
    if (this.successorPeer !== this.selfPeer || !this.replica || !selfId) {
      this.timer = setTimeout(() => this.lost(), HOST_GRACE_MS)
      return
    }
    this.events.promoted?.(this.replica, selfId)
  }

  private lost(): void {
    clearTimeout(this.timer)
    this.publish({ ...this.state, error: 'hostLeft' })
  }

  private publish(state: SessionState<P['snapshot']>): void {
    this.state = { ...state, awaySince: this.awaySince }
    this.listeners.forEach((listener) => listener(this.state))
  }

  private routeVoice(route: VoiceRoute): void {
    this.voice = route
    this.voiceListeners.forEach((listener) => listener(route))
  }
}
