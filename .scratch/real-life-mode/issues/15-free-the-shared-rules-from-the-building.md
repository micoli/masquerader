# 15: Free the shared rules from the building and the positions

**Status:** done

**Blocked by:** 00

## Parent

[Spec](../spec.md)

## What to build

A prefactoring with no visible change. `RealWorld` reuses the rules of the 3D game, but `tasks` and `sabotage` take a `Building`, `death` drops bodies at coordinates and `powers` measures distances. Separate what does not depend on space, so that both worlds call the same rules; the 3D world keeps the part that does.

## Acceptance criteria

- [x] Task assignment and progress work from a list of tasks and stations, without a `Building`
- [x] The countdown and the one-at-a-time rule of sabotages work without positions; the presence at a station is decided by the world
- [x] A death, its record and the heartbreak of a lover work without coordinates; the body is left by the 3D world
- [x] Use limits, cooldowns, notebook, protection, poison, bets and blackmail work without distances; choosing the nearest player stays in the 3D world
- [x] The limit of players is a parameter where a shared rule needs it
- [x] The 3D game is unchanged: its tests pass without a change of expectation, and a save made before still restores

## Comments

- The rules live in `roles/basePowers.ts`, `rules/victory.ts`, `rules/death.ts`, `rules/sabotage.ts` and `rules/tasks.ts`; `roles/powers.ts` keeps what needs a position.
- No shared rule read the limit of players: only the 3D world and its lobby do, so nothing had to become a parameter.
- `death.test.ts` builds its yard with the new `fallen` callback; no expectation changed.
