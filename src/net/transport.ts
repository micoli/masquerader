import type {
  LinkStats,
  MediaChannel,
  Message as LibMessage,
  Replica as LibReplica,
  Seat,
  Speaker,
  Transport as LibTransport,
  TransportHandlers as LibTransportHandlers,
  VoiceRoute,
} from '@micoli/p2p-game'
import type { GameProtocol } from './protocol'

export type { Arrival } from './protocol'
export type { LinkStats, MediaChannel, Seat, Speaker, VoiceRoute }
export type Message = LibMessage<GameProtocol>
export type Replica = LibReplica<GameProtocol>
export type Transport = LibTransport<GameProtocol>
export type TransportHandlers = LibTransportHandlers<GameProtocol>
