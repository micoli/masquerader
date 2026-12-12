import type { Action, Point, Snapshot } from '../shared/core/types'
import type { Dress } from '../shared/core/outfit'
import type { WorldSave } from '../shared/core/world'

export interface Speaker {
  id: string
  volume: number
}

// Peers this one sends its voice to, and the voices it plays, by peer id.
export interface VoiceRoute {
  listeners: string[]
  speakers: Record<string, Speaker>
}

// Who a player is when they ask for a place; the token proves a place already theirs.
export interface Arrival {
  name: string
  token: string
  dress?: Dress
}

export interface Seat {
  id: string
  name: string
}

// Everything the successor needs to take over as host.
export interface Replica {
  epoch: number
  world: WorldSave
  seats: [string, Seat][]
  joined: number
}

export type Message =
  | { type: 'host'; epoch: number }
  | ({ type: 'join' } & Arrival)
  | { type: 'full' }
  | { type: 'replaced' }
  | { type: 'input'; input: Point }
  | { type: 'action'; action: Action }
  | { type: 'snapshot'; snapshot: Snapshot; successor: string | null }
  | { type: 'replica'; packed: string }
  | { type: 'voice'; route: VoiceRoute }

export interface TransportHandlers {
  message: (message: Message, from: string) => void
  peerJoin: (peerId: string) => void
  peerLeave: (peerId: string) => void
}

// What a peer connection has carried so far; hops is 1 for a direct connection.
export interface LinkStats {
  peerId: string
  hops: number
  direct: boolean
  bytesSent: number
  bytesReceived: number
}

export interface MediaChannel {
  addStream: (stream: MediaStream, peerId: string) => void
  removeStream: (stream: MediaStream, peerId: string) => void
  onStream: (handler: (stream: MediaStream, peerId: string) => void) => void
}

export interface Transport {
  selfId: () => Promise<string>
  listen: (handlers: TransportHandlers) => void
  // Settles once the message is delivered, when the transport can tell.
  send: (message: Message, target?: string) => void | Promise<void>
  leave: () => void | Promise<void>
  // Round trip time to a peer, in milliseconds.
  ping?: (peerId: string) => Promise<number>
  links?: () => Promise<LinkStats[]>
  media?: MediaChannel
}
