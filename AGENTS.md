# AGENTS.md

Masquerader: social deduction game in the browser, host-authoritative and peer-to-peer, no backend. See [README.md](README.md), [docs/spec.md](docs/spec.md), [docs/rules.md](docs/rules.md) and the decisions in [docs/adr](docs/adr).

## Vocabulary

Use the terms of [GLOSSARY.md](GLOSSARY.md) and avoid the words it lists under `_Avoid_` (*host* not server, *building* not map, *ghost* not spectator, *bot* not AI). Add a term there when introducing a concept.

## Layout

- `src/shared`: pure game logic (world, rules, bots, simulation, buildings as JSON). No DOM, Three.js or React, so it runs in Node.
- `@micoli/p2p-game` ([own repository](https://github.com/micoli/p2p-game)): the peer-to-peer module (host and guest sessions, host migration, transport, saved game, adaptive send rate, network overlay), generic over the game; a git dependency, built on install.
- `src/net`: the thin layer plugging the game (`World`, its snapshot, inputs and actions) into `@micoli/p2p-game`.
- `src/game`: Three.js rendering and input.
- `src/ui`: React screens and windows, one folder per feature.
- `src/i18n`: `en.ts` and `fr.ts`, kept in step.
- `tools/`: building editor, GLB viewer, the printable real-life boards (never change the identifiers of `src/shared/realLife/codes.json`: boards are already printed) and the generator of the low-poly props in `public/models` (do not edit those by hand).

## Rules of the architecture

- The host holds the only authoritative `World`; guests send inputs and render replicas. No game rule in `src/ui` or `src/game`.
- State a guest must see goes through the replication in `src/net`; keep host migration working (ADR 0009).
- Telemetry never carries names, codes or chat (ADR 0010).
- Buildings are validated for playability; edit them with `npm run building-editor`.
- No code, protocol or asset from Among Us or Impostor (ADR 0002).

## Checks

Run `npm run lint` (`npm run format` fixes), `npm test` and `npm run build` before finishing a change. Tests sit next to the code as `*.test.ts`; a UI component gets a `*.stories.tsx` next to it.

After a deployment, follow [docs/agents/after-deploy.md](docs/agents/after-deploy.md).

## Dev servers

Pitchfork daemons of [pitchfork.toml](pitchfork.toml), namespace `mq`: `dev`, `lan`, `building-editor`, `glb-viewer`, `storybook`. Start with `pitchfork start mq/<name>` or the pitchfork MCP server; [.claude/launch.json](.claude/launch.json) goes through `tools/pitchfork-preview.sh <daemon> <port> <service>`. Every dev server answers `/healthcheck` with its service name (`tools/healthcheck.ts`); the script starts the daemon when the port is free, stops a node server that answers as another service, forwards the port the preview pane was given (needs `socat`) and follows the daemon logs. A server already running belongs to the user: reuse it, never stop it unless you started it.

## Conventions

- Code, comments and commits in English; comments only where the code cannot say it.
- Early returns; one React component per file.
- Every player-facing string goes through `src/i18n`, in both languages.
- Git hooks in `.githooks` are installed by `npm ci`; do not bypass them.
- Talk to the maintainer in French.

## Agent skills

### Issue tracker

Issues live as markdown files under `.scratch/`, versioned with the code. See `docs/agents/issue-tracker.md`.

### Triage labels

The default five: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the root. See `docs/agents/domain.md`.
