import type { Action, Point } from '../shared/core/types'
import { cleanName, World } from '../shared/core/world'
import type { HostControls, Session, SessionState } from './session'
import { packReplica } from './replicaPacking'
import { measureTick } from '../monitoring/gameMetrics'
import { SendRate } from './sendRate'
import { startTicker } from './ticker'
import type { Arrival, Message, Replica, Seat, Transport, VoiceRoute } from './transport'
import type { PlayerLink } from './session'

const HOST_ID = 'host'
const TICK_MS = 1000 / 30
const MAX_STEP_SECONDS = 0.1
const VOICE_EVERY_TICKS = 3
const REPLICA_EVERY_TICKS = 300
const REPLICA_GAP_TICKS = 6
const PING_EVERY_MS = 2000

export type HostStart = Arrival | { replica: Replica; selfId: string }

export interface HostEvents {
  // Another host with a later epoch took over: this one stops and should become a guest.
  demoted?: (message: Extract<Message, { type: 'host' }>, from: string) => void
  // Called with the game as it stands, as often as a replica is due, to keep it on this device, whether or not a successor is replicated to.
  persist?: (replica: Replica, selfId: string) => void
}

interface Link {
  rate: SendRate
  sentAt: number
  inFlight: boolean
  pingedAt: number
}

export class HostSession implements Session {
  readonly world: World
  readonly controls: HostControls = {
    start: () => this.world.start(),
    backToLobby: () => this.world.backToLobby(),
    addBot: () => this.world.addBot(),
    removeBot: () => this.world.removeBot(),
    configure: (changes) => this.world.configure(changes),
  }
  private readonly selfId: string
  private readonly epoch: number
  private readonly guests = new Map<string, string>()
  // Seats stay on the host and its successor: knowing a token is enough to take a player's place.
  private readonly seats = new Map<string, Seat>()
  private readonly listeners = new Set<(state: SessionState) => void>()
  private readonly stopTicker: () => void
  private readonly sent = new Map<string, string>()
  private readonly pipes = new Map<string, Link>()
  private readonly voiceListeners = new Set<(route: VoiceRoute) => void>()
  private voice: VoiceRoute = { listeners: [], speakers: {} }
  private readonly routed = new Map<string, string>()
  private selfPeer: string | null = null
  private successorPeer: string | null = null
  private replicated = -1
  private replicatedAt = 0
  // One replica at a time keeps the latest from queuing behind stale ones.
  private replicaInFlight = false
  private persisted = -1
  private persistedAt = 0
  private ticks = 0
  private last = performance.now()
  private joined = 0

  constructor(
    private readonly transport: Transport,
    start: HostStart,
    private readonly events: HostEvents = {},
  ) {
    if ('replica' in start) {
      const { replica, selfId } = start
      this.world = World.restore(replica.world)
      this.selfId = selfId
      this.epoch = replica.epoch + 1
      this.joined = replica.joined
      replica.seats.forEach(([token, seat]) => this.seats.set(token, seat))
      this.world.holdPlacesBut(selfId)
      this.world.reconnect(selfId)
    } else {
      this.world = new World()
      this.selfId = HOST_ID
      this.epoch = 0
      this.world.add(HOST_ID, start.name, false, start.dress)
      this.seats.set(start.token, { id: HOST_ID, name: start.name })
    }
    this.world.host = this.selfId
    transport.listen({
      peerJoin: (peerId) => transport.send({ type: 'host', epoch: this.epoch }, peerId),
      peerLeave: (peerId) => this.drop(peerId),
      message: (message, from) => {
        if (message.type === 'host') return this.yieldTo(message, from)
        if (message.type === 'join') return this.join(from, message)
        const id = this.guests.get(from)
        if (!id) return
        if (message.type === 'input') return this.world.setInput(id, message.input)
        if (message.type === 'action') this.actAs(id, message.action)
      },
    })
    if ('replica' in start) transport.send({ type: 'host', epoch: this.epoch })
    void transport.selfId().then((peerId) => (this.selfPeer = peerId))
    this.stopTicker = startTicker(TICK_MS, () => measureTick(() => this.tick()))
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

  sendInput(input: Point): void {
    this.world.setInput(this.selfId, input)
  }

  act(action: Action): void {
    this.actAs(this.selfId, action)
  }

  private actAs(id: string, action: Action): void {
    this.world.act(id, action)
    if (action.kind !== 'rename') return
    const name = cleanName(action.name)
    if (!name) return
    this.seats.forEach((seat) => {
      if (seat.id === id) seat.name = name
    })
  }

  leave() {
    this.stopTicker()
    return this.transport.leave()
  }

  private yieldTo(message: Extract<Message, { type: 'host' }>, from: string): void {
    if (message.epoch <= this.epoch) return
    this.stopTicker()
    this.events.demoted?.(message, from)
  }

  private join(peerId: string, { name, token, dress }: Arrival): void {
    if (this.guests.has(peerId)) return
    const seat = this.seats.get(token)
    if (seat?.id === this.selfId) return
    if (seat && this.world.has(seat.id)) return this.reseat(peerId, seat.id)
    // A place lost for good still keeps its name, whatever the new device calls itself.
    const kept = seat?.name ?? String(name)
    const id = `player-${++this.joined}`
    if (!this.world.add(id, kept, false, dress)) return void this.transport.send({ type: 'full' }, peerId)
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
    this.world.reconnect(id)
  }

  private drop(peerId: string): void {
    const id = this.guests.get(peerId)
    if (!id) return
    this.forget(peerId)
    this.world.disconnect(id)
  }

  private forget(peerId: string): void {
    this.guests.delete(peerId)
    this.sent.delete(peerId)
    this.routed.delete(peerId)
    this.pipes.delete(peerId)
  }

  // Nothing moves during meetings, so unchanged snapshots are not sent again.
  private publish(id: string, peerId: string): void {
    const link = this.linkTo(peerId)
    this.measure(link, peerId)
    const now = performance.now()
    if (now - link.sentAt < link.rate.intervalMs - TICK_MS / 2) return
    // Only the latest snapshot matters, so none queues behind one still on its way.
    if (link.inFlight) return link.rate.held()
    const snapshot = this.world.snapshotFor(id)
    const message: Message = { type: 'snapshot', snapshot, successor: this.successorPeer }
    const serialized = JSON.stringify(message)
    if (this.sent.get(peerId) === serialized) return
    this.sent.set(peerId, serialized)
    link.sentAt = now
    const delivery = this.transport.send(message, peerId)
    if (!(delivery instanceof Promise)) return
    link.inFlight = true
    void delivery.finally(() => {
      link.inFlight = false
      link.rate.delivered()
    })
  }

  private linkTo(peerId: string): Link {
    let link = this.pipes.get(peerId)
    if (!link) {
      link = { rate: new SendRate(), sentAt: -Infinity, inFlight: false, pingedAt: performance.now() }
      this.pipes.set(peerId, link)
    }
    return link
  }

  private measure(link: Link, peerId: string): void {
    const now = performance.now()
    if (!this.transport.ping || now - link.pingedAt < PING_EVERY_MS) return
    link.pingedAt = now
    void this.transport.ping(peerId).then(
      (ms) => link.rate.roundTrip(ms),
      () => {},
    )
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
    return [...this.pipes.values()].map((link) => link.rate.hz)
  }

  private tick(): void {
    const now = performance.now()
    this.world.step(Math.min((now - this.last) / 1000, MAX_STEP_SECONDS))
    this.last = now
    this.ticks++
    this.replicate()
    this.persist()
    this.guests.forEach((id, peerId) => this.publish(id, peerId))
    if (this.ticks % VOICE_EVERY_TICKS === 0) this.routeVoices()
    const snapshot = this.world.snapshotFor(this.selfId)
    this.listeners.forEach((listener) => listener({ snapshot, error: null }))
  }

  // The successor always holds the game as of the last event, and at most a few seconds old.
  private replicate(): void {
    const successor = this.world.successor()
    const peer = [...this.guests].find(([, id]) => id === successor)?.[0] ?? null
    const changed = peer !== this.successorPeer
    this.successorPeer = peer
    if (!peer || this.replicaInFlight) return
    const age = this.ticks - this.replicatedAt
    const eventful = this.world.revision !== this.replicated && age >= REPLICA_GAP_TICKS
    if (!changed && !eventful && age < REPLICA_EVERY_TICKS) return
    this.replicated = this.world.revision
    this.replicatedAt = this.ticks
    this.replicaInFlight = true
    void packReplica(this.replica())
      .then((packed) => this.transport.send({ type: 'replica', packed }, peer))
      .finally(() => (this.replicaInFlight = false))
  }

  private replica(): Replica {
    return { epoch: this.epoch, world: this.world.save(), seats: [...this.seats], joined: this.joined }
  }

  private persist(): void {
    const { persist } = this.events
    if (!persist) return
    const age = this.ticks - this.persistedAt
    const eventful = this.world.revision !== this.persisted && age >= REPLICA_GAP_TICKS
    if (!eventful && age < REPLICA_EVERY_TICKS) return
    this.persisted = this.world.revision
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
    this.world.hearing().forEach((heard, listenerId) => {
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
