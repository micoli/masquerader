import { GuestSession as PeerGuestSession, HOST_GRACE_MS } from '@micoli/p2p-game'
import type { GameProtocol } from './protocol'

export { HOST_GRACE_MS }

export class GuestSession extends PeerGuestSession<GameProtocol> {}
