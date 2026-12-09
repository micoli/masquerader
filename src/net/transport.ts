import type { Action, Point, Snapshot } from '../shared/core/types'

export type Message =
  | { type: 'host' }
  | { type: 'join'; name: string; token: string }
  | { type: 'full' }
  | { type: 'input'; input: Point }
  | { type: 'action'; action: Action }
  | { type: 'snapshot'; snapshot: Snapshot }

export interface TransportHandlers {
  message: (message: Message, from: string) => void
  peerJoin: (peerId: string) => void
  peerLeave: (peerId: string) => void
}

export interface Transport {
  listen: (handlers: TransportHandlers) => void
  send: (message: Message, target?: string) => void
  leave: () => void | Promise<void>
}
