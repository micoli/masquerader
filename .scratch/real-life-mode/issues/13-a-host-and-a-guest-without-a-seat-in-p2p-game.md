# 13: A host and a guest without a seat in @micoli/p2p-game

**Status:** done

**Blocked by:** 00

## Parent

[Spec](../spec.md)

## What to build

This ticket is done in the [p2p-game repository](https://github.com/micoli/p2p-game), then its version is raised here. `HostSession` always adds the host to the game, and a former host who comes back after a migration is added as a player. The module needs a host that runs the game without a place in it, and a guest that receives a snapshot without a place, so that a dedicated host can exist and come back.

## Acceptance criteria

- [x] A game can be hosted without calling `add` for the host; the host still receives a snapshot of its own
- [x] A host without a seat is recognised when it comes back after a migration and becomes a guest without a seat, never a player, even when the game is full
- [x] A guest without a seat cannot send an action or an input, and is never the successor
- [x] A saved game of a host without a seat is resumed without giving it one
- [x] A host with a seat behaves as before; the existing tests of the module pass
- [x] The dependency is raised here and the 3D game's tests pass

## Comments

- Published as `@micoli/p2p-game` v0.1.5.
