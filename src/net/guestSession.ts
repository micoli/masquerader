import { GuestSession as PeerGuestSession, HOST_GRACE_MS } from '../../lib/p2p'
import type { GameProtocol } from './protocol'

export { HOST_GRACE_MS }

export class GuestSession extends PeerGuestSession<GameProtocol> {}
