import { joinRoom } from 'trystero'
import type { Message, Transport } from './transport'

const APP_ID = 'masquerader'

export const createTrysteroTransport = (code: string): Transport => {
  const room = joinRoom({ appId: APP_ID }, code)
  const action = room.makeAction<any>('game')

  return {
    listen: (handlers) => {
      action.onMessage((message: Message, { peerId }) => handlers.message(message, peerId))
      room.onPeerJoin(({ peerId }) => handlers.peerJoin(peerId))
      room.onPeerLeave(({ peerId }) => handlers.peerLeave(peerId))
    },
    send: (message, target) => {
      // A peer can drop between two ticks; its departure is reported by onPeerLeave.
      action.send(message, { target }).catch(() => {})
    },
    leave: () => room.leave(),
  }
}
