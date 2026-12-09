import type { Action, Point } from '../shared/core/types'
import { World } from '../shared/core/world'
import type { HostControls, Session, SessionState } from './session'
import { startTicker } from './ticker'
import type { Transport } from './transport'

const HOST_ID = 'host'
const TICK_MS = 1000 / 30
const MAX_STEP_SECONDS = 0.1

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
  private readonly tokens = new Map<string, string>()
  private readonly listeners = new Set<(state: SessionState) => void>()
  private readonly stopTicker: () => void
  private readonly sent = new Map<string, string>()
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
    this.stopTicker = startTicker(TICK_MS, () => this.tick())
  }

  subscribe(listener: (state: SessionState) => void) {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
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
    const previous = this.tokens.get(token)
    if (previous && this.world.has(previous)) {
      this.guests.forEach((id, peer) => id === previous && this.guests.delete(peer))
      this.guests.set(peerId, previous)
      return this.world.reconnect(previous)
    }
    const id = `player-${++this.joined}`
    if (!this.world.add(id, String(name))) return this.transport.send({ type: 'full' }, peerId)
    this.guests.set(peerId, id)
    this.tokens.set(token, id)
  }

  private drop(peerId: string): void {
    const id = this.guests.get(peerId)
    if (!id) return
    this.guests.delete(peerId)
    this.sent.delete(peerId)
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
    const snapshot = this.world.snapshotFor(HOST_ID)
    this.listeners.forEach((listener) => listener({ snapshot, error: null }))
  }
}
