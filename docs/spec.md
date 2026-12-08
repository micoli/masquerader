# Masquerader V1

Open-source game in the browser reproducing Among Us mechanics with an original identity: a masked ball in a manor. No code, protocol or assets from Impostor or Among Us. Terms are defined in [GLOSSARY.md](../GLOSSARY.md).

## Stack

- TypeScript, React, Three.js, Trystero, Vite, Vitest.
- Networking, host and guest sessions, QR invite, FR/EN texts, debug grid and GitHub Pages workflow are copied from night-owls (no shared library).
- Host-authoritative: see [ADR 0001](adr/0001-host-authoritative-p2p.md).
- MIT license, deployed on GitHub Pages.

## Scope

- 4 to 10 players, 1 or 2 impostors, desktop and touch devices.
- Fixed isometric camera following the player; walls block sight; impostors see further; the lights sabotage reduces sight.
- One hand-drawn map of about 10 rooms, described as a grid. Scenery from low-poly primitives. Player characters are the 12 rigged GLB `mini-characters` copied from `urbtopia/assets/managed-models` (own work; clips include `walk`, `idle`, `interact-*`, `pick-up`, `emote-*`; there is no death clip).
- Text chat in meetings only, no voice.

Out of scope: special roles, cameras and admin table, several maps, cosmetics, doors and communications sabotages, host migration.

## Rules

- Lobby settings: impostor count, kill cooldown, task count, discussion and voting duration, role reveal on ejection. Defaults as in Among Us.
- Tasks: wires, card swipe, keypad code, targets, timed transfer, two-step delivery. Impostors get fake tasks.
- Sabotages: lights (one panel), boiler (two players at two stations within 45 s). Cooldown between sabotages; emergency button locked during a boiler sabotage.
- Meetings: secret votes until close, skip allowed, tie ejects nobody.
- Ghosts pass through walls, see everything, finish tasks (which count), chat among themselves. Dead impostors can still sabotage.
- Crewmates win when all tasks are done or all impostors are ejected. Impostors win when they equal the living crewmates or a boiler sabotage is not repaired.
- Late joiners wait for the next round. A disconnected player can take their place back within 60 s.
- The host plays too; the game ends when the host leaves.

## Bots

Added by the host in the lobby, rule-based. Crewmates do tasks, repair and report. Impostors kill isolated targets, sabotage and vent. In meetings they vote on what they saw and post canned messages.

## Debug

Local addresses only: `?debug=N` shows several players side by side, with forced roles and bot filling.

## Slices

1. Lobby, networked movement, map, sight, minimal moving bots.
2. Roles, kill, report, meeting, vote.
3. Tasks and victory.
4. Sabotages, vents, ghosts.
5. Full bots.
6. Touch and polish.
