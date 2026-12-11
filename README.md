# Masquerader

*At the masked ball, everyone lies.*

Open-source social deduction game in the browser, inspired by Among Us. No game server: the host's browser runs the game and the others connect peer-to-peer with a code, a link or a QR code.

Work in progress: roles, kills, meetings, votes, tasks, sabotages, secret passages and ghosts are playable with 4 to 10 players or bots. Bots hunt, flee, report, ring the bell and vote on what they saw. See [docs/spec.md](docs/spec.md).

## Controls

`W` `A` `S` `D` or arrows (`Z` `Q` `S` `D` on AZERTY), or the pad on touch devices. `F` kills, `R` reports a body, `U` does a task, repairs, or rings the bell in the ballroom, `V` uses a secret passage, `M` turns the microphone on or off once voice chat is on in the menu, or is held to talk in push to talk mode. Every key except `Escape` can be changed in the menu, under Key bindings; the choice is kept on the device.

## Playing on phones

`npm run lan` serves the game over HTTPS on port 4173 of the local network, reloading on every change; accept the self-signed certificate on the phone.

## Development

Requires Node.js 24 or later.

```bash
npm ci
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run build
```

```bash
npm run sim
```

`npm run sim` plays 30 rounds between bots at each difficulty and fails when a bot breaks a rule of conduct (a crewmate lying about where it was, an impostor giving its accomplice away, a vote without a word…) or when its testimony drifts too far from what really happened; the [Bot simulation](.github/workflows/simulation.yml) workflow runs it on every pull request. `SIM_SEED=7 SIM_DIFFICULTY=hard npm run sim` replays a single round and prints its meetings, roles revealed; the workflow can be started by hand with the same seed and difficulty.

On local addresses (`localhost`, `127.0.0.1`…), query parameters open debug views of the game, e.g. http://localhost:5173/?meeting=voting :

| URL | Shows |
|---|---|
| `?debug=1` to `?debug=4` | 1 to 4 players side by side, each in its own session |
| `?minigame=<name>` | a task or repair window on its own, with links to the others: `wires`, `swipe`, `keypad`, `targets`, `transfer`, `mice`, `cups`, `piano`, `champagne`, `masks`, `candelabra`, `delivery-take`, `delivery-deliver`, `lights`, `communications` |
| `?meeting=<scenario>` | the meeting panel: `discussion`, `voting`, `result`, `ghost` |
| `?endgame=<scenario>` | the end screen: `tasks`, `ejection`, `desertion`, `parity`, `boiler`, `impostor` |
| `?outfit` | the outfit dialog |

The servers can also run as [pitchfork](https://pitchfork.jdx.dev) daemons (see [`pitchfork.toml`](pitchfork.toml)), started and stopped from the command line or the dashboard on http://localhost:3120/:

| Service | URL | Started by |
|---|---|---|
| Game | http://localhost:5173/ | `pitchfork start mq/dev` |
| Game on the local network | https://localhost:4173/ | `pitchfork start mq/lan` |
| Building editor | http://localhost:5191/ | `pitchfork start mq/building-editor` |
| GLB viewer | http://localhost:5190/ | `pitchfork start mq/glb-viewer` |

## Models

`npm run glb-viewer` opens a viewer for the models in `public/models` on port 5190.

The furniture and game objects are described one per file in [tools/props/models](tools/props/models), on the shared palette and primitives of [tools/props/kit.ts](tools/props/kit.ts); the accessories of the outfits (masks, hats, gloves, capes) are in [tools/props/accessories](tools/props/accessories), built in the space of the silhouettes. `npm run models` rebuilds them all, or only the ones named after `--`, e.g. `npm run models -- chair mask-cat`.

Buildings are JSON files in [src/shared/building/buildings](src/shared/building/buildings): rooms, corridors, task stations, vents, sabotage points and furniture. Any new file there shows up in the lobby vote. `npm run building-editor` opens an editor for them on port 5191: it draws the plan, places furniture and stations, checks that the building is playable (everything reachable, no station blocked) and saves the file.

## License

MIT
