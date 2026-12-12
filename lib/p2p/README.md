# p2p

Host-authoritative peer-to-peer sessions over WebRTC (Trystero), with no backend.

- One peer, the host, runs the game and sends each guest a snapshot; guests send inputs and actions.
- Host migration: the host replicates the whole game to a successor, who takes over when the host stays unreachable.
- Saved game: the host also keeps the game in IndexedDB so it can resume it when nobody could take over; guests wait with a counter of the host's absence.
- Adaptive send rate: the host lowers the update rate of each guest whose link is slow (30, 20, 15 or 10 Hz).
- Network overlay (React): hops and throughput of each connection, switched on by a preference stored on the device.

## Plugging a game in

Describe what travels with a `Protocol` (arrival, snapshot, input, action, save), implement `HostGame` on the authoritative state, and give a `HostGameFactory` to `PeerSession`. `src/net` does it for Masquerader.

The module must not import anything outside `lib/p2p`; `independence.test.ts` checks it.

## Packaging

`package.json` makes the folder a package (`@masquerader/p2p`, private for now). It ships TypeScript sources through `index.ts`, so the consumer's bundler (Vite) compiles them; React is a peer dependency for the overlay and `trystero` a dependency. Keep its versions in step with the root `package.json`.
