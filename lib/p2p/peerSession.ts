import type { HostGame, HostGameFactory } from './hostGame'
import { GuestSession } from './guestSession'
import { HostSession, type HostStart } from './hostSession'
import type { Message, Protocol, Replica, Transport, TransportHandlers, VoiceRoute } from './protocol'
import type { PlayerLink, Session, SessionState } from './session'

export type Persist<P extends Protocol> = (replica: Replica<P>, selfId: string) => void

export interface PeerOptions<P extends Protocol, G extends HostGame<P>> {
  factory: HostGameFactory<P, G>
  persist?: Persist<P>
  // Wraps each tick of the host, to time it.
  measure?: (run: () => void) => void
}

// A player's session for the whole game, switching between host and guest as the host migrates.
export class PeerSession<P extends Protocol, G extends HostGame<P>> implements Session<P> {
  private current: Session<P>
  private handlers: TransportHandlers<P> | null = null
  private readonly relay: Transport<P>
  private readonly listeners = new Set<(state: SessionState<P['snapshot']>) => void>()
  private readonly voiceListeners = new Set<(route: VoiceRoute) => void>()
  private unsubscribe: () => void = () => {}
  private voice: VoiceRoute = { listeners: [], speakers: {} }

  protected constructor(
    private readonly transport: Transport<P>,
    private readonly arrival: P['arrival'],
    start: HostStart<P> | null,
    private readonly options: PeerOptions<P, G>,
  ) {
    this.relay = {
      selfId: () => transport.selfId(),
      listen: (handlers) => (this.handlers = handlers),
      send: (message, target) => transport.send(message, target),
      leave: () => {},
      ping: transport.ping,
      links: transport.links,
      media: transport.media,
    }
    transport.listen({
      message: (message, from) => this.handlers?.message(message, from),
      peerJoin: (peerId) => this.handlers?.peerJoin(peerId),
      peerLeave: (peerId) => this.handlers?.peerLeave(peerId),
    })
    this.current = start ? this.host(start) : this.guest()
    this.follow()
  }

  get controls(): unknown {
    return this.current.controls
  }

  get hosting(): boolean {
    return this.current instanceof HostSession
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
    this.current.sendInput(input)
  }

  act(action: P['action']): void {
    this.current.act(action)
  }

  latency(): Promise<number | null> {
    return this.current.latency?.() ?? Promise.resolve(null)
  }

  links(): Promise<PlayerLink[]> {
    return this.current.links?.() ?? Promise.resolve([])
  }

  sendRates(): number[] {
    return this.current.sendRates?.() ?? []
  }

  leave() {
    this.unsubscribe()
    this.current.leave()
    return this.transport.leave()
  }

  private host(start: HostStart<P>): Session<P> {
    return new HostSession(
      this.relay,
      start,
      {
        demoted: (message, from) => this.demote(message, from),
        persist: this.options.persist,
        measure: this.options.measure,
      },
      this.options.factory,
    )
  }

  private guest(): GuestSession<P> {
    return new GuestSession(this.relay, this.arrival, {
      promoted: (replica, selfId) => this.switchTo(() => this.host({ replica, selfId })),
    })
  }

  private demote(message: Message<P>, from: string): void {
    this.switchTo(() => this.guest())
    this.handlers?.message(message, from)
  }

  private switchTo(next: () => Session<P>): void {
    this.unsubscribe()
    void this.current.leave()
    this.current = next()
    this.follow()
  }

  private follow(): void {
    const states = this.current.subscribe((state) => this.listeners.forEach((listener) => listener(state)))
    const voices = this.current.subscribeVoice((route) => {
      this.voice = route
      this.voiceListeners.forEach((listener) => listener(route))
    })
    this.unsubscribe = () => {
      states()
      voices()
    }
  }
}
