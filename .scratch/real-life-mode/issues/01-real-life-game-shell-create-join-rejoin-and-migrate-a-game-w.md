# 01: Real-life game shell: create, join, rejoin and migrate a game without a 3D world

**Status:** done

**Blocked by:** 00

**Source:** migrated from GitHub issue 21

## Parent

[Spec](../spec.md)

## What to build

A real-life game can be created, joined and kept alive. From the home screen a host chooses "real-life game" instead of the 3D one; the game is a real-life game for its whole life. Its lobby lists the players (humans only, 4 to 12, no bots) and lets them leave, rejoin through their rejoin link, and come back after a host migration or a resume. The network layer, session and screens stop assuming that every game is the 3D world: a second game plugs into the same peer-to-peer module through the same host-game interface, with its own protocol types and its own save.

This is the prefactoring that every other ticket needs; the real-life world itself is only a shell here (a roster and a phase).

## Acceptance criteria

- [x] Home offers a real-life game next to the 3D one, only with `?irl` in the address for now; the choice is fixed once the game is created
- [x] The lobby shows the roster, refuses bots and refuses a 13th human
- [x] A round cannot start with fewer than 4 players
- [x] The snapshot and the save carry the mode; a guest joins with an ordinary invite link
- [x] An away player keeps their place without limit; the host can remove them from the lobby
- [x] Host migration is on by default; a host who plays on a phone is warned to keep it awake
- [x] Rejoin link, away, host migration and resume work for a real-life game, covered through the host-game interface
- [x] The 3D game is unchanged and its tests pass
- [x] Every player-facing string exists in English and French
- [x] Telemetry carries no names, codes or chat

## Comments

- `src/shared/realLife` holds the world, `src/net/gameModes.ts` tells the two games apart and downloads the mode on demand, `src/ui/screens/PlayScreen.tsx` picks the screen.
- A guest of a real-life game shows the 3D screen until the first snapshot tells the mode.
