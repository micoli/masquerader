import type { Action, Point, Snapshot } from '../shared/core/types'

export interface Speaker {
  id: string
  volume: number
}

// Peers this one sends its voice to, and the voices it plays, by peer id.
export interface VoiceRoute {
  listeners: string[]
  speakers: Record<string, Speaker>
}

export type Message =
  | { type: 'host' }
  | { type: 'join'; name: string; token: string }
  | { type: 'full' }
  | { type: 'replaced' }
  | { type: 'input'; input: Point }
  | { type: 'action'; action: Action }
  | { type: 'snapshot'; snapshot: Snapshot }
  | { type: 'voice'; route: VoiceRoute }

export interface TransportHandlers {
  message: (message: Message, from: string) => void
  peerJoin: (peerId: string) => void
  peerLeave: (peerId: string) => void
}

export interface MediaChannel {
  addStream: (stream: MediaStream, peerId: string) => void
  removeStream: (stream: MediaStream, peerId: string) => void
  onStream: (handler: (stream: MediaStream, peerId: string) => void) => void
}

export interface Transport {
  selfId: () => Promise<string>
  listen: (handlers: TransportHandlers) => void
  send: (message: Message, target?: string) => void
  leave: () => void | Promise<void>
  media?: MediaChannel
}
