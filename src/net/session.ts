import type { Settings } from '../shared/core/settings'
import type { Action, Point, Snapshot } from '../shared/core/types'
import type { LinkStats, VoiceRoute } from './transport'

export interface SessionState {
  snapshot: Snapshot | null
  error: 'full' | 'hostAway' | 'hostLeft' | 'replaced' | null
  // When the host became unreachable, while it still is.
  awaySince?: number
}

export interface PlayerLink extends LinkStats {
  playerId: string
}

export interface HostControls {
  start: () => void
  backToLobby: () => void
  addBot: () => void
  removeBot: () => void
  configure: (changes: Partial<Settings>) => void
}

export interface Session {
  controls?: HostControls
  subscribe: (listener: (state: SessionState) => void) => () => void
  subscribeVoice: (listener: (route: VoiceRoute) => void) => () => void
  sendInput: (input: Point) => void
  act: (action: Action) => void
  leave: () => void | Promise<void>
  // Round trip time to the host, null when there is none to measure.
  latency?: () => Promise<number | null>
  // How often this host updates each guest, in Hz.
  sendRates?: () => number[]
  // The connections this player depends on: the host for a guest, every guest for the host.
  links?: () => Promise<PlayerLink[]>
}
