import type { Message, Transport, TransportHandlers } from './session'

type Packed = { type: 'snapshot'; packed: string; successor: string | null }

const isPacked = (message: unknown): message is Packed => (message as Packed).type === 'snapshot' && 'packed' in (message as Packed)

const toBase64 = (bytes: Uint8Array) => {
  let binary = ''
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)))
  return btoa(binary)
}

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0))

const through = async (bytes: BlobPart, transform: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(transform)).arrayBuffer())

export const packSnapshot = async (snapshot: unknown) => toBase64(await through(JSON.stringify(snapshot), new CompressionStream('gzip')))

export const unpackSnapshot = async (packed: string) =>
  JSON.parse(new TextDecoder().decode(await through(fromBase64(packed) as BlobPart, new DecompressionStream('gzip'))))

const CODEC = 'gzip'

type Joining = { type: 'join'; snapshots?: string }

const claims = (message: Message) => message.type === 'join' && (message as Joining).snapshots === CODEC

// A guest claims it can read packed snapshots when it joins; the host packs only for the peers that did, so older builds keep working.
export const compressedTransport = (inner: Transport, { send: enabled }: { send: boolean }): Transport => {
  const capable = new Set<string>()
  return {
    ...inner,
    listen: (handlers: TransportHandlers) => {
      // Decoding is asynchronous: later messages wait their turn so snapshots never overtake each other.
      let pending = Promise.resolve()
      let waiting = 0
      const deliver = (message: Message, from: string) => {
        if (claims(message)) capable.add(from)
        if (!isPacked(message) && waiting === 0) return handlers.message(message, from)
        waiting++
        pending = pending
          .then(async () => {
            if (!isPacked(message)) return handlers.message(message, from)
            const snapshot = await unpackSnapshot(message.packed)
            handlers.message({ type: 'snapshot', snapshot, successor: message.successor }, from)
          })
          .catch(() => {})
          .finally(() => void waiting--)
      }
      inner.listen({
        ...handlers,
        message: deliver,
        peerLeave: (peerId) => {
          capable.delete(peerId)
          handlers.peerLeave(peerId)
        },
      })
    },
    send: (message, target) => {
      if (message.type === 'join') return inner.send({ ...message, snapshots: CODEC } as Message, target)
      if (!enabled || message.type !== 'snapshot' || !target || !capable.has(target)) return inner.send(message, target)
      return packSnapshot(message.snapshot).then((packed) =>
        inner.send({ type: 'snapshot', packed, successor: message.successor } as unknown as Message, target),
      )
    },
  }
}
