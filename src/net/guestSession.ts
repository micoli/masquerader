import type { Action, Point } from '../shared/core/types'
import type { Session, SessionState } from './session'
import type { Transport, VoiceRoute } from './transport'

export class GuestSession implements Session {
  private hostId: string | null = null
  private state: SessionState = { snapshot: null, error: null }
  private readonly listeners = new Set<(state: SessionState) => void>()
  private readonly voiceListeners = new Set<(route: VoiceRoute) => void>()
  private voice: VoiceRoute = { listeners: [], speakers: {} }

  constructor(
    private readonly transport: Transport,
    name: string,
    token: string,
  ) {
    transport.listen({
      peerJoin: () => {},
      peerLeave: (peerId) => {
        if (peerId !== this.hostId) return
        this.hostId = null
        this.routeVoice({ listeners: [], speakers: {} })
        this.publish({ ...this.state, error: 'hostLeft' })
      },
      message: (message, from) => {
        if (message.type === 'host') {
          this.hostId = from
          return transport.send({ type: 'join', name, token }, from)
        }
        if (from !== this.hostId) return
        if (message.type === 'full') return this.publish({ snapshot: null, error: 'full' })
        if (message.type === 'replaced') return this.publish({ snapshot: null, error: 'replaced' })
        if (message.type === 'snapshot') return this.publish({ snapshot: message.snapshot, error: null })
        if (message.type === 'voice') this.routeVoice(message.route)
      },
    })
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
    if (!this.hostId) return
    this.transport.send({ type: 'input', input }, this.hostId)
  }

  act(action: Action): void {
    if (!this.hostId) return
    this.transport.send({ type: 'action', action }, this.hostId)
  }

  leave() {
    return this.transport.leave()
  }

  private publish(state: SessionState): void {
    this.state = state
    this.listeners.forEach((listener) => listener(state))
  }

  private routeVoice(route: VoiceRoute): void {
    this.voice = route
    this.voiceListeners.forEach((listener) => listener(route))
  }
}
