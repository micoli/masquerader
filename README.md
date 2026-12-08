# Masquerader

*At the masked ball, everyone lies.*

Open-source social deduction game in the browser, inspired by Among Us. No game server: the host's browser runs the game and the others connect peer-to-peer with a code, a link or a QR code.

Work in progress: roles, kills, meetings, votes, tasks, sabotages, secret passages and ghosts are playable with 4 to 10 players or bots. Bots hunt, flee, report, ring the bell and vote on what they saw. See [docs/spec.md](docs/spec.md).

## Controls

`W` `A` `S` `D` or arrows (`Z` `Q` `S` `D` on AZERTY), or the pad on touch devices. `F` kills, `R` reports a body, `E` does a task, repairs, or rings the bell in the ballroom, `V` uses a secret passage.

## Playing on phones

`npm run lan` builds the game and serves it over HTTPS on port 4173 of the local network; accept the self-signed certificate on the phone.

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

On local addresses, `?debug=1` to `?debug=4` shows several players side by side.

## License

MIT
