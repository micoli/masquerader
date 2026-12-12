import { LocalHub as PeerLocalHub } from '../../lib/p2p'
import type { GameProtocol } from './protocol'

export class LocalHub extends PeerLocalHub<GameProtocol> {}
