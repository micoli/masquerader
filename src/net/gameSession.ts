import { GuestSession } from './guestSession'
import { HostSession, type HostStart } from './hostSession'
import type { HostControls, PlayerLink, Session, SessionState } from './session'
import type { SavedGame } from './savedGame'
import type { Arrival, Message, Replica, Transport, TransportHandlers, VoiceRoute } from './transport'

export type Persist = (replica: Replica, selfId: string) => void

// A player's session for the whole game, switching between host and guest as the host migrates.
export class GameSession implements Session {
  private current: Session
  private handlers: TransportHandlers | null = null
  private readonly relay: Transport
  private readonly listeners = new Set<(state: SessionState) => void>()
  private readonly voiceListeners = new Set<(route: VoiceRoute) => void>()
  private unsubscribe: () => void = () => {}
  private voice: VoiceRoute = { listeners: [], speakers: {} }

  private constructor(
    private readonly transport: Transport,
    private readonly arrival: Arrival,
    start: HostStart | null,
    private readonly persist?: Persist,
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

  static host(transport: Transport, arrival: Arrival, persist?: Persist): GameSession {
    return new GameSession(transport, arrival, arrival, persist)
  }

  static resume(transport: Transport, arrival: Arrival, { replica, selfId }: SavedGame, persist?: Persist): GameSession {
    return new GameSession(transport, arrival, { replica, selfId }, persist)
  }

  static join(transport: Transport, arrival: Arrival): GameSession {
    return new GameSession(transport, arrival, null)
  }

  get controls(): HostControls | undefined {
    return this.current.controls
  }

  get hosting(): boolean {
    return this.current instanceof HostSession
  }

  subscribe(listener: (state: SessionState) => void) {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  subscribeVoice(listener: (route: VoiceRoute) => void) {
    this.voiceListeners.add(listener)
    listener(this.voice)
    return () => void this.voiceListeners.delete(listener)
  }

  sendInput(input: Parameters<Session['sendInput']>[0]): void {
    this.current.sendInput(input)
  }

  act(action: Parameters<Session['act']>[0]): void {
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

  private host(start: HostStart): HostSession {
    return new HostSession(this.relay, start, {
      demoted: (message, from) => this.demote(message, from),
      persist: this.persist,
    })
  }

  private guest(): GuestSession {
    return new GuestSession(this.relay, this.arrival, {
      promoted: (replica, selfId) => this.switchTo(() => this.host({ replica, selfId })),
    })
  }

  private demote(message: Message, from: string): void {
    this.switchTo(() => this.guest())
    this.handlers?.message(message, from)
  }

  private switchTo(next: () => Session): void {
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
