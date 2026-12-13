import type {
  Message as LibMessage,
  Replica as LibReplica,
  Transport as LibTransport,
  TransportHandlers as LibTransportHandlers,
  LinkStats,
  MediaChannel,
  Seat,
  Speaker,
  VoiceRoute,
} from '@micoli/p2p-game'
import type { GameProtocol } from './protocol'

export type { Arrival } from './protocol'
export type { LinkStats, MediaChannel, Seat, Speaker, VoiceRoute }
export type Message = LibMessage<GameProtocol>
export type Replica = LibReplica<GameProtocol>
export type Transport = LibTransport<GameProtocol>
export type TransportHandlers = LibTransportHandlers<GameProtocol>
