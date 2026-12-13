import { HOST_GRACE_MS, GuestSession as PeerGuestSession } from '@micoli/p2p-game'
import type { GameProtocol } from './protocol'

export { HOST_GRACE_MS }

export class GuestSession extends PeerGuestSession<GameProtocol> {}
