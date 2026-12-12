import type { LinkStats, Protocol, VoiceRoute } from './protocol'

export interface SessionState<S> {
  snapshot: S | null
  error: 'full' | 'hostAway' | 'hostLeft' | 'replaced' | null
  // When the host became unreachable, while it still is.
  awaySince?: number
}

export interface PlayerLink extends LinkStats {
  playerId: string
}

export interface Session<P extends Protocol> {
  // What the host can do with its game, when this peer is the host.
  controls?: unknown
  subscribe: (listener: (state: SessionState<P['snapshot']>) => void) => () => void
  subscribeVoice: (listener: (route: VoiceRoute) => void) => () => void
  sendInput: (input: P['input']) => void
  act: (action: P['action']) => void
  leave: () => void | Promise<void>
  // Round trip time to the host, null when there is none to measure.
  latency?: () => Promise<number | null>
  // How often this host updates each guest, in Hz.
  sendRates?: () => number[]
  // The connections this player depends on: the host for a guest, every guest for the host.
  links?: () => Promise<PlayerLink[]>
}
