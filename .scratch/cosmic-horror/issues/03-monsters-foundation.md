# 03: Monsters in the world

**Status:** resolved

**Blocked by:** 01

## Parent

[Spec](../spec.md)

## What to build

A monster is an entity of the `World` that is not a player: no colour, vote or roster place, neither killed nor ejected. Buildings of the horror universe list spawn points and a maximum per kind in their JSON and in the editor; Dread chooses how many of each are played. Monsters are replicated to guests and drawn with a placeholder model; ghosts always see them. Nothing acts yet: this ticket only puts them in the world, moves them between spawn points and keeps them out of the roster, the score and the victory checks.

## Acceptance criteria

- [ ] A monster never appears in the roster, votes, fates or parity
- [ ] Spawn points and per-kind maxima are validated in the building file and editor; a horror building without any spawn point is refused
- [ ] Guests see the monsters; host migration keeps them where they were
- [ ] Their brain state is not replicated (as ADR 0012)
- [ ] Tests for placement and for the roster and parity exclusion

## Comments

- Done: `src/shared/monsters`, building field `monsters` (spawn points) with checks, temple spawn points, placement farthest from the players at the start and after each meeting, Dread counts, snapshot `monsters` seen within sight (ghosts see all), save and restore, placeholder shapes in `src/game/monsterMeshes.ts`.
- Deferred: placing spawn points in the building editor; real models (sculta, to validate with the maintainer).
