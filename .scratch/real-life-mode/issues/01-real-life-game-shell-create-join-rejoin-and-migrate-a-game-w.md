# 01: Real-life game shell: create, join, rejoin and migrate a game without a 3D world

**Status:** ready-for-agent

**Blocked by:** None (can start immediately)

**Source:** migrated from GitHub issue 21

## Parent

[Spec](../spec.md)

## What to build

A real-life game can be created, joined and kept alive. From the home screen a host chooses "real-life game" instead of the 3D one; the game is a real-life game for its whole life. Its lobby lists the players (humans only, 4 to 12, no bots) and lets them leave, rejoin through their rejoin link, and come back after a host migration or a resume. The network layer, session and screens stop assuming that every game is the 3D world: a second game plugs into the same peer-to-peer module through the same host-game interface, with its own protocol types and its own save.

This is the prefactoring that every other ticket needs; the real-life world itself is only a shell here (a roster and a phase).

## Acceptance criteria

- [ ] Home offers a real-life game next to the 3D one; the choice is fixed once the game is created
- [ ] The lobby shows the roster, refuses bots and refuses a 13th human
- [ ] A round cannot start with fewer than 4 players
- [ ] The host can be a dedicated host: it creates and runs the game without taking a seat, is absent from the roster and from the 4 to 12 count, and is never chosen as successor
- [ ] A dedicated host's screen shows the lobby, connections, phase and timers only, never a role, task or fate
- [ ] A dedicated host that comes back after a migration gets its neutral screen without a place (change in `@micoli/p2p-game`)
- [ ] The snapshot and the save carry the mode; a guest joins with an ordinary invite link
- [ ] An away player keeps their place until the host removes them, which counts as a desertion
- [ ] Host migration is on by default; a host who plays on a phone is warned to keep it awake
- [ ] Rejoin link, away, host migration and resume work for a real-life game, covered through the host-game interface
- [ ] The 3D game is unchanged and its tests pass
- [ ] Every player-facing string exists in English and French
- [ ] Telemetry carries no names, codes or chat
