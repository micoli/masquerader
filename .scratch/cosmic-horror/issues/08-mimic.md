# 08: Mimic

**Status:** resolved

**Blocked by:** 03

## Parent

[Spec](../spec.md)

## What to build

A mimic appears out of everyone's sight with the look of a living player who is not in the room, walks and pretends to work, and vanishes when someone gets close or sees the real player at the same time. It never exists during a meeting. Each appearance adds 3 to the Terror. Bots take it for the player it imitates: it enters their sighting log, which spoils alibis and trails.

## Acceptance criteria

- [ ] It only appears when no player has it in sight, and copies the outfit and colour of a living player in another room
- [ ] It vanishes when approached, when seen with the real player, and at the start of any meeting
- [ ] A bot's sighting log records it as the imitated player; a test shows an alibi being contradicted
- [ ] Ghosts see it for what it is; host migration keeps it; strings in `en.ts` and `fr.ts`

## Comments

- Done: mimics appear out of sight (nobody within 6 cells or watching) in another room than the player they copy, walk like a player, live 25 s, vanish when someone is within 2.5 cells or sees them with the real player, and at every meeting; +3 Terror each; the living see them as a copy of that player (renderer draws it under its own id), ghosts see the monster; bots take them for the copied player (sighting log and trail); `maxMimics` in the building caps them; tests.
- Deferred: the real (non-placeholder) look of a ghost's view of a mimic (sculta, to validate).
