# 02: Follow a living player

**Status:** done

**Blocked by:** None

## Parent

[Spec](../spec.md)

## What to build

A ghost's view centred on a living player, with previous and next commands, the followed player's name on screen, and the voice heard from that player's position.

Demoable on its own: die, press next, watch and hear a player across the building, then move to come back.

## Acceptance criteria

- [x] Previous and next go through the living players, bots and vented players included, and wrap around
- [x] Two rebindable commands (`KeyQ`, `KeyT`) listed in the key bindings, and two touch buttons, for ghosts only
- [x] The host refuses to let a living or waiting player follow; the followed player is never told
- [x] The living are heard around the followed player; ghosts are heard as before
- [x] Movement or a meeting stops following; the ghost's own position never changes
- [x] On the target's death or departure, the view holds for 3 s, then returns to the ghost
- [x] World, voice, key bindings and session tests; a story for the buttons
- [x] Strings in English and French; `docs/rules.md` updated
