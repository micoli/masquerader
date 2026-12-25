# Masquerader

*At the masked ball, everyone lies.*

Open-source social deduction game in the browser, inspired by Among Us. No game server: the host's browser runs the game and the others connect peer-to-peer with a code, a link or a QR code.

Work in progress: roles, kills, meetings, votes, tasks, sabotages, secret passages and ghosts are playable with 4 to 10 players or bots. Bots hunt, flee, report, ring the bell and vote on what they saw. See [docs/spec.md](docs/spec.md).

## Controls

`W` `A` `S` `D` or arrows (`Z` `Q` `S` `D` on AZERTY), or the pad on touch devices. `F` kills, `R` reports a body, `U` does a task, repairs, or rings the bell in the ballroom, `V` uses a secret passage, `M` turns the microphone on or off once voice chat is on in the menu, or is held to talk in push to talk mode. Every key except `Escape` can be changed in the menu, under Key bindings; the choice is kept on the device.

## Playing on phones

`npm run lan` serves the game over HTTPS on port 4173 of the local network, reloading on every change; accept the self-signed certificate on the phone.

The game installs as an app: on an iPhone, open it in Safari, then Share > Add to Home Screen. The smallest supported screen is the iPhone SE (375 × 667 points), in both orientations. Reopening the app within three hours goes back to the game it was in, since iOS often closes apps left in the background.

## Playing in a real house

The home screen also offers a real-life game for 4 to 12 players: everyone walks through a real house with a badge on their back, and the phones scan the codes of the printed boards. See [docs/real-life.md](docs/real-life.md).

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

`npm test` includes a simulation that plays 30 rounds between bots at each difficulty and fails when a bot breaks a rule of conduct (a crewmate lying about where it was, an impostor giving its accomplice away, a vote without a word…) or when its testimony drifts too far from what really happened. `SIM_SEED=7 SIM_DIFFICULTY=hard npm test -- bots` replays a single round and prints its meetings, roles revealed.

`npm run storybook` opens [Storybook](https://storybook.js.org) on http://localhost:6006/ with the interface screens and windows on their own: the minigames and repair windows, the meeting panel (`discussion`, `voting`, `result`, `ghost`), the end screen, the outfit dialog, the lobby and the HUD elements. A new component gets a `*.stories.tsx` file next to it.

On local addresses (`localhost`, `127.0.0.1`…), `?debug=1` to `?debug=4` shows 1 to 4 players side by side, each in its own session.

The servers can also run as [pitchfork](https://pitchfork.jdx.dev) daemons (see [`pitchfork.toml`](pitchfork.toml)), started and stopped from the command line or the dashboard on http://localhost:3120/:

| Service | URL | Started by |
|---|---|---|
| Game | http://localhost:5173/ | `pitchfork start mq/dev` |
| Game on the local network | https://localhost:4173/ | `pitchfork start mq/lan` |
| Building editor | http://localhost:5191/ | `pitchfork start mq/building-editor` |
| GLB viewer | http://localhost:5190/ | `pitchfork start mq/glb-viewer` |
| Storybook | http://localhost:6006/ | `pitchfork start mq/storybook` |

## Models

`npm run glb-viewer` opens a viewer for the models in `public/models` on port 5190.

The furniture and game objects are described one per file in [tools/props/models](tools/props/models), on the shared palette and primitives of [tools/props/kit.ts](tools/props/kit.ts); the accessories of the outfits (masks, hats, gloves, capes) are in [tools/props/accessories](tools/props/accessories), built in the space of the silhouettes. `npm run models` rebuilds them all, or only the ones named after `--`, e.g. `npm run models -- chair mask-cat`.

Buildings are JSON files in [src/shared/building/buildings](src/shared/building/buildings): rooms, corridors, task stations, vents, sabotage points and furniture. Any new file there shows up in the lobby vote. `npm run building-editor` opens an editor for them on port 5191: it draws the plan, places furniture and stations, checks that the building is playable (everything reachable, no station blocked) and saves the file.

## License

MIT
