import type { Action, Point } from '../shared/core/types'
import { World } from '../shared/core/world'
import type { HostControls, Session, SessionState } from './session'
import { startTicker } from './ticker'
import type { Transport, VoiceRoute } from './transport'

const HOST_ID = 'host'
const TICK_MS = 1000 / 30
const MAX_STEP_SECONDS = 0.1
const VOICE_EVERY_TICKS = 3

interface Seat {
  id: string
  name: string
}

export class HostSession implements Session {
  readonly world = new World()
  readonly controls: HostControls = {
    start: () => this.world.start(),
    backToLobby: () => this.world.backToLobby(),
    addBot: () => this.world.addBot(),
    removeBot: () => this.world.removeBot(),
    configure: (changes) => this.world.configure(changes),
  }
  private readonly guests = new Map<string, string>()
  // Tokens stay on the host: knowing one is enough to take a player's place.
  private readonly seats = new Map<string, Seat>()
  private readonly listeners = new Set<(state: SessionState) => void>()
  private readonly stopTicker: () => void
  private readonly sent = new Map<string, string>()
  private readonly voiceListeners = new Set<(route: VoiceRoute) => void>()
  private voice: VoiceRoute = { listeners: [], speakers: {} }
  private readonly routed = new Map<string, string>()
  private selfPeer: string | null = null
  private ticks = 0
  private last = performance.now()
  private joined = 0

  constructor(
    private readonly transport: Transport,
    name: string,
  ) {
    this.world.add(HOST_ID, name)
    transport.listen({
      peerJoin: (peerId) => transport.send({ type: 'host' }, peerId),
      peerLeave: (peerId) => this.drop(peerId),
      message: (message, from) => {
        if (message.type === 'join') return this.join(from, message.name, message.token)
        const id = this.guests.get(from)
        if (!id) return
        if (message.type === 'input') return this.world.setInput(id, message.input)
        if (message.type === 'action') this.world.act(id, message.action)
      },
    })
    void transport.selfId().then((peerId) => (this.selfPeer = peerId))
    this.stopTicker = startTicker(TICK_MS, () => this.tick())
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
    this.world.setInput(HOST_ID, input)
  }

  act(action: Action): void {
    this.world.act(HOST_ID, action)
  }

  leave() {
    this.stopTicker()
    return this.transport.leave()
  }

  private join(peerId: string, name: string, token: string): void {
    if (this.guests.has(peerId)) return
    const seat = this.seats.get(token)
    if (seat && this.world.has(seat.id)) return this.reseat(peerId, seat.id)
    // A place lost for good still keeps its name, whatever the new device calls itself.
    const kept = seat?.name ?? String(name)
    const id = `player-${++this.joined}`
    if (!this.world.add(id, kept)) return this.transport.send({ type: 'full' }, peerId)
    this.guests.set(peerId, id)
    this.seats.set(token, { id, name: kept })
  }

  private reseat(peerId: string, id: string): void {
    this.guests.forEach((seated, peer) => {
      if (seated !== id) return
      this.guests.delete(peer)
      this.sent.delete(peer)
      this.routed.delete(peer)
      this.transport.send({ type: 'replaced' }, peer)
    })
    this.guests.set(peerId, id)
    this.world.reconnect(id)
  }

  private drop(peerId: string): void {
    const id = this.guests.get(peerId)
    if (!id) return
    this.guests.delete(peerId)
    this.sent.delete(peerId)
    this.routed.delete(peerId)
    this.world.disconnect(id)
  }

  // Nothing moves during meetings, so unchanged snapshots are not sent again.
  private publish(id: string, peerId: string): void {
    const snapshot = this.world.snapshotFor(id)
    const serialized = JSON.stringify(snapshot)
    if (this.sent.get(peerId) === serialized) return
    this.sent.set(peerId, serialized)
    this.transport.send({ type: 'snapshot', snapshot }, peerId)
  }

  private tick(): void {
    const now = performance.now()
    this.world.step(Math.min((now - this.last) / 1000, MAX_STEP_SECONDS))
    this.last = now
    this.guests.forEach((id, peerId) => this.publish(id, peerId))
    if (++this.ticks % VOICE_EVERY_TICKS === 0) this.routeVoices()
    const snapshot = this.world.snapshotFor(HOST_ID)
    this.listeners.forEach((listener) => listener({ snapshot, error: null }))
  }

  // Each peer only sends its voice to those allowed to hear it, so no client can eavesdrop.
  private routeVoices(): void {
    const self = this.selfPeer
    if (!self) return
    const peers = new Map([[HOST_ID, self]])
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
