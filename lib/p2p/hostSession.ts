import type { HostGame, HostGameFactory } from './hostGame'
import type { Arrival, Message, Protocol, Replica, Seat, Transport, VoiceRoute } from './protocol'
import { packReplica } from './replicaPacking'
import { SendRate } from './sendRate'
import type { PlayerLink, Session, SessionState } from './session'
import { startTicker } from './ticker'

const HOST_ID = 'host'
const TICK_MS = 1000 / 30
const MAX_STEP_SECONDS = 0.1
const VOICE_EVERY_TICKS = 3
const REPLICA_EVERY_TICKS = 300
const REPLICA_GAP_TICKS = 6
const PING_EVERY_MS = 2000

// Another host announcing itself with its epoch.
export type HostMessage = { type: 'host'; epoch: number; playerId?: string }

export type HostStart<P extends Protocol> = P['arrival'] | { replica: Replica<P>; selfId: string }

export interface HostEvents<P extends Protocol> {
  // Another host with a later epoch took over: this one stops and should become a guest.
  demoted?: (message: HostMessage, from: string) => void
  // Called with the game as it stands, as often as a replica is due, to keep it on this device, whether or not a successor is replicated to.
  persist?: (replica: Replica<P>, selfId: string) => void
  // Wraps each tick, to time it.
  measure?: (run: () => void) => void
}

interface Pipe {
  rate: SendRate
  inFlight: boolean
  pingedAt: number
}

export class HostSession<P extends Protocol, G extends HostGame<P>> implements Session<P> {
  readonly game: G
  private readonly selfId: string
  private readonly epoch: number
  private readonly guests = new Map<string, string>()
  // Seats stay on the host and its successor: knowing a token is enough to take a player's place.
  private readonly seats = new Map<string, Seat>()
  private readonly listeners = new Set<(state: SessionState<P['snapshot']>) => void>()
  private readonly stopTicker: () => void
  private readonly sent = new Map<string, string>()
  private readonly pipes = new Map<string, Pipe>()
  private readonly voiceListeners = new Set<(route: VoiceRoute) => void>()
  private voice: VoiceRoute = { listeners: [], speakers: {} }
  private readonly routed = new Map<string, string>()
  private selfPeer: string | null = null
  private successorPeer: string | null = null
  private replicated = -1
  private replicatedAt = 0
  // One replica at a time keeps the latest from queuing behind stale ones.
  private replicaInFlight = false
  private snapshotted: { ticks: number; replica: Replica<P> } | null = null
  private persisted = -1
  private persistedAt = 0
  private ticks = 0
  private last = performance.now()
  private joined = 0

  constructor(
    private readonly transport: Transport<P>,
    start: HostStart<P>,
    private readonly events: HostEvents<P>,
    factory: HostGameFactory<P, G>,
  ) {
    if ('replica' in start) {
      const { replica, selfId } = start
      this.game = factory.restore(replica.game)
      this.selfId = selfId
      this.epoch = replica.epoch + 1
      this.joined = replica.joined
      replica.seats.forEach(([token, seat]) => this.seats.set(token, seat))
      this.game.holdPlacesBut(selfId)
      this.game.reconnect(selfId)
    } else {
      this.game = factory.create()
      this.selfId = HOST_ID
      this.epoch = 0
      this.game.add(HOST_ID, start.name, start)
      this.seats.set(start.token, { id: HOST_ID, name: start.name })
    }
    this.game.claimHost(this.selfId)
    transport.listen({
      peerJoin: (peerId) => transport.send(this.announcement(), peerId),
      peerLeave: (peerId) => this.drop(peerId),
      message: (message, from) => {
        if (message.type === 'host') return this.yieldTo(message, from)
        if (message.type === 'join') return this.join(from, message)
        const id = this.guests.get(from)
        if (!id) return
        if (message.type === 'input') return this.game.setInput(id, message.input)
        if (message.type === 'action') this.actAs(id, message.action)
      },
    })
    if ('replica' in start) transport.send(this.announcement())
    void transport.selfId().then((peerId) => (this.selfPeer = peerId))
    const measure = events.measure ?? ((run: () => void) => run())
    this.stopTicker = startTicker(TICK_MS, () => measure(() => this.tick()))
  }

  get controls(): unknown {
    return this.game.controls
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
    this.game.setInput(this.selfId, input)
  }

  act(action: P['action']): void {
    this.actAs(this.selfId, action)
  }

  private actAs(id: string, action: P['action']): void {
    this.game.act(id, action)
    const name = this.game.nameOf(id)
    if (!name) return
    this.seats.forEach((seat) => {
      if (seat.id === id) seat.name = name
    })
  }

  leave() {
    this.stopTicker()
    return this.transport.leave()
  }

  async links(): Promise<PlayerLink[]> {
    const links = (await this.transport.links?.()) ?? []
    return links.flatMap((link) => {
      const playerId = this.guests.get(link.peerId)
      return playerId ? [{ ...link, playerId }] : []
    })
  }

  // Send rate of each guest, in Hz, for the performance measures.
  sendRates(): number[] {
    return [...this.pipes.values()].map((pipe) => pipe.rate.hz)
  }

  private announcement(): HostMessage {
    return { type: 'host', epoch: this.epoch, playerId: this.selfId }
  }

  private yieldTo(message: HostMessage, from: string): void {
    if (message.epoch <= this.epoch) return
    this.stopTicker()
    this.events.demoted?.(message, from)
  }

  private join(peerId: string, arrival: Arrival & P['arrival']): void {
    if (this.guests.has(peerId)) return
    const { token, name } = arrival
    const seat = this.seats.get(token)
    if (seat?.id === this.selfId) return
    if (seat && this.game.has(seat.id)) return this.reseat(peerId, seat.id)
    // A place lost for good still keeps its name, whatever the new device calls itself.
    const kept = seat?.name ?? String(name)
    const id = `player-${++this.joined}`
    if (!this.game.add(id, kept, arrival)) return void this.transport.send({ type: 'full' }, peerId)
    this.guests.set(peerId, id)
    this.seats.set(token, { id, name: kept })
  }

  private reseat(peerId: string, id: string): void {
    this.guests.forEach((seated, peer) => {
      if (seated !== id) return
      this.forget(peer)
      this.transport.send({ type: 'replaced' }, peer)
    })
    this.guests.set(peerId, id)
    this.game.reconnect(id)
  }

  private drop(peerId: string): void {
    const id = this.guests.get(peerId)
    if (!id) return
    this.forget(peerId)
    this.game.disconnect(id)
  }

  private forget(peerId: string): void {
    this.guests.delete(peerId)
    this.sent.delete(peerId)
    this.routed.delete(peerId)
    this.pipes.delete(peerId)
  }

  // Nothing moves during meetings, so unchanged snapshots are not sent again.
  private publish(id: string, peerId: string): void {
    const pipe = this.pipeTo(peerId)
    this.measure(pipe, peerId)
    const now = performance.now()
    if (!pipe.rate.isDue(now)) return
    // Only the latest snapshot matters, so none queues behind one still on its way.
    if (pipe.inFlight) return pipe.rate.held()
    const snapshot = this.game.snapshotFor(id)
    const message: Message<P> = { type: 'snapshot', snapshot, successor: this.successorPeer }
    const serialized = JSON.stringify(message)
    if (this.sent.get(peerId) === serialized) return
    this.sent.set(peerId, serialized)
    pipe.rate.markSent(now)
    const delivery = this.transport.send(message, peerId)
    if (!(delivery instanceof Promise)) return
    pipe.inFlight = true
    void delivery.finally(() => {
      pipe.inFlight = false
      pipe.rate.delivered()
    })
  }

  private pipeTo(peerId: string): Pipe {
    let pipe = this.pipes.get(peerId)
    if (!pipe) {
      pipe = { rate: new SendRate(), inFlight: false, pingedAt: performance.now() }
      this.pipes.set(peerId, pipe)
    }
    return pipe
  }

  private measure(pipe: Pipe, peerId: string): void {
    const now = performance.now()
    if (!this.transport.ping || now - pipe.pingedAt < PING_EVERY_MS) return
    pipe.pingedAt = now
    void this.transport.ping(peerId).then(
      (ms) => pipe.rate.roundTrip(ms),
      () => {},
    )
  }

  private tick(): void {
    const now = performance.now()
    this.game.step(Math.min((now - this.last) / 1000, MAX_STEP_SECONDS))
    this.last = now
    this.ticks++
    this.replicate()
    this.persist()
    this.guests.forEach((id, peerId) => this.publish(id, peerId))
    if (this.ticks % VOICE_EVERY_TICKS === 0) this.routeVoices()
    const snapshot = this.game.snapshotFor(this.selfId)
    this.listeners.forEach((listener) => listener({ snapshot, error: null }))
  }

  // The successor always holds the game as of the last event, and at most a few seconds old.
  private replicate(): void {
    const successor = this.game.successor()
    const peer = [...this.guests].find(([, id]) => id === successor)?.[0] ?? null
    const changed = peer !== this.successorPeer
    this.successorPeer = peer
    if (!peer || this.replicaInFlight) return
    const age = this.ticks - this.replicatedAt
    const eventful = this.game.revision !== this.replicated && age >= REPLICA_GAP_TICKS
    if (!changed && !eventful && age < REPLICA_EVERY_TICKS) return
    this.replicated = this.game.revision
    this.replicatedAt = this.ticks
    this.replicaInFlight = true
    void packReplica(this.replica())
      .then((packed) => this.transport.send({ type: 'replica', packed }, peer))
      .finally(() => (this.replicaInFlight = false))
  }

  // Saving the game is the heaviest part of a tick, so it is done once however many take it.
  private replica(): Replica<P> {
    if (this.snapshotted?.ticks !== this.ticks) {
      const replica = { epoch: this.epoch, game: this.game.save(), seats: [...this.seats], joined: this.joined }
      this.snapshotted = { ticks: this.ticks, replica }
    }
    return this.snapshotted.replica
  }

  private persist(): void {
    const { persist } = this.events
    if (!persist) return
    const age = this.ticks - this.persistedAt
    const eventful = this.game.revision !== this.persisted && age >= REPLICA_GAP_TICKS
    if (!eventful && age < REPLICA_EVERY_TICKS) return
    this.persisted = this.game.revision
    this.persistedAt = this.ticks
    persist(this.replica(), this.selfId)
  }

  // Each peer only sends its voice to those allowed to hear it, so no client can eavesdrop.
  private routeVoices(): void {
    const self = this.selfPeer
    if (!self) return
    const peers = new Map([[this.selfId, self]])
    this.guests.forEach((id, peerId) => peers.set(id, peerId))
    const routes = new Map<string, VoiceRoute>([...peers.values()].map((peerId) => [peerId, { listeners: [], speakers: {} }]))
    this.game.hearing().forEach((heard, listenerId) => {
      const listener = peers.get(listenerId)
      if (!listener) return
      heard.forEach((volume, speakerId) => {
        const speaker = peers.get(speakerId)
        if (!speaker) return
        routes.get(speaker)!.listeners.push(listener)
        routes.get(listener)!.speakers[speaker] = { id: speakerId, volume }
      })
    })
    routes.forEach((route, peerId) => {
      const serialized = JSON.stringify(route)
      if (this.routed.get(peerId) === serialized) return
      this.routed.set(peerId, serialized)
      if (peerId === self) return this.routeVoice(route)
      this.transport.send({ type: 'voice', route }, peerId)
    })
  }

  private routeVoice(route: VoiceRoute): void {
    this.voice = route
    this.voiceListeners.forEach((listener) => listener(route))
  }
}
