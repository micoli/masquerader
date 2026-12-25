import type { Session as LibSession, SessionState as LibSessionState, Protocol } from '@micoli/p2p-game'
import type { RealSettings } from '../shared/realLife/settings'
import type { RealAction, RealSave, RealSnapshot } from '../shared/realLife/types'
import type { Arrival } from './protocol'

export interface RealProtocol extends Protocol {
  arrival: Arrival
  snapshot: RealSnapshot
  // Nobody steers anything in a real house.
  input: null
  action: RealAction
  save: RealSave
}

export interface RealHostControls {
  start: () => void
  backToLobby: () => void
  // For a host without a place, who cannot act as a player.
  pause: () => void
  resume: () => void
  configure: (changes: Partial<RealSettings>) => void
  remove: (id: string) => void
  nameSurveyor: (id: string) => void
}

export type RealSessionState = LibSessionState<RealSnapshot>

export interface RealSession extends LibSession<RealProtocol> {
  controls?: RealHostControls
  latest?: RealSessionState
}
