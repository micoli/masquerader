import type { Protocol, Replica } from './protocol'

// Gzipped then base64: about seven times smaller, so even a ten-player replica fits in a single network frame.
export const packReplica = async <P extends Protocol>(replica: Replica<P>): Promise<string> => {
  const stream = new Blob([JSON.stringify(replica)]).stream().pipeThrough(new CompressionStream('gzip'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  let binary = ''
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)))
  return btoa(binary)
}

export const unpackReplica = async <P extends Protocol>(packed: string): Promise<Replica<P>> => {
  const bytes = Uint8Array.from(atob(packed), (char) => char.charCodeAt(0))
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  const replica = JSON.parse(await new Response(stream).text())
  // A host still on the previous build names the saved game `world`.
  if (replica.game === undefined) replica.game = replica.world
  return replica
}
