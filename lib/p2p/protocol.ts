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
}

// What a game plugs into the module: the shapes of what travels between host and guests.
export interface Protocol {
  arrival: Arrival
  // What a guest renders; selfId is the id of the guest's own player.
  snapshot: { selfId: string }
  input: unknown
  action: unknown
  // The whole authoritative state, as the host saves it and hands it to its successor.
  save: unknown
}

export interface Seat {
  id: string
  name: string
}

// Everything the successor needs to take over as host.
export interface Replica<P extends Protocol> {
  epoch: number
  game: P['save']
  seats: [string, Seat][]
  joined: number
}

export type Message<P extends Protocol> =
  // playerId is the host's own player, so guests can name the connection to it.
  | { type: 'host'; epoch: number; playerId?: string }
  | ({ type: 'join' } & P['arrival'])
  | { type: 'full' }
  | { type: 'replaced' }
  | { type: 'input'; input: P['input'] }
  | { type: 'action'; action: P['action'] }
  | { type: 'snapshot'; snapshot: P['snapshot']; successor: string | null }
  | { type: 'replica'; packed: string }
  | { type: 'voice'; route: VoiceRoute }

export interface TransportHandlers<P extends Protocol> {
  message: (message: Message<P>, from: string) => void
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

export interface Transport<P extends Protocol> {
  selfId: () => Promise<string>
  listen: (handlers: TransportHandlers<P>) => void
  // Settles once the message is delivered, when the transport can tell.
  send: (message: Message<P>, target?: string) => void | Promise<void>
  leave: () => void | Promise<void>
  // Round trip time to a peer, in milliseconds.
  ping?: (peerId: string) => Promise<number>
  links?: () => Promise<LinkStats[]>
  media?: MediaChannel
}
