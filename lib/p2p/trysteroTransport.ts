import { joinRoom } from 'trystero'
import type { LinkStats, Message, Protocol, Transport } from './protocol'

const carried = async (connection: RTCPeerConnection | null): Promise<Pick<LinkStats, 'bytesSent' | 'bytesReceived'>> => {
  const totals = { bytesSent: 0, bytesReceived: 0 }
  if (!connection) return totals
  const reports = await connection.getStats().catch(() => null)
  reports?.forEach((report) => {
    if (report.type !== 'data-channel') return
    totals.bytesSent += report.bytesSent ?? 0
    totals.bytesReceived += report.bytesReceived ?? 0
  })
  return totals
}

// appId keeps the rooms of one game apart from those of another; code names the room.
export const createTrysteroTransport = <P extends Protocol>(appId: string, code: string): Transport<P> => {
  const room = joinRoom({ appId }, code)
  const action = room.makeAction<any>('game')

  return {
    selfId: () => room.getSelf().then(({ peerId }) => peerId),
    listen: (handlers) => {
      action.onMessage((message: Message<P>, { peerId }) => handlers.message(message, peerId))
      room.onPeerJoin(({ peerId }) => handlers.peerJoin(peerId))
      room.onPeerLeave(({ peerId }) => handlers.peerLeave(peerId))
    },
    send: (message, target) => {
      // A peer can drop between two ticks; its departure is reported by onPeerLeave.
      return action.send(message, { target }).then(
        () => {},
        () => {},
      )
    },
    leave: () => room.leave(),
    ping: (peerId) => room.ping(peerId),
    links: () =>
      Promise.all(
        Object.entries(room.getPeers()).map(async ([peerId, { hops, direct, connection }]) => ({
          peerId,
          hops,
          direct,
          ...(await carried(connection)),
        })),
      ),
    media: {
      addStream: (stream, peerId) => void room.addStream(stream, { target: peerId }).catch(() => {}),
      removeStream: (stream, peerId) => room.removeStream(stream, { target: peerId }),
      onStream: (handler) => void room.onPeerStream((stream, { peerId }) => handler(stream, peerId)),
    },
  }
}
