# 01: Terror gauge, Dread setting and awakening

**Status:** ready-for-agent

**Blocked by:** none

## Parent

[Spec](../spec.md)

## What to build

The `World` of a round in a horror building holds a Terror gauge from 0 to 100 that rises with time (25, 15 or 10 min to fill when calm, normal or relentless) and stands still during a meeting. A Dread round setting (calm, normal, relentless, default normal) appears in the lobby only when the building's universe is horror. At 100 the round ends with a new victory cause, awakening, and no winner: no victory bonus in the score, and the end screen says nobody won. The gauge is shown to everyone by the HUD and hidden by the communications sabotage like the crew progress. Replicated in the snapshot, the replica of the successor and the saved game.

## Acceptance criteria

- [ ] Terror and Dread exist in the world and settings only for a horror building; other universes behave exactly as before
- [ ] Terror fills in 25, 15 or 10 min of round time, unchanged by a meeting
- [ ] At 100 the round ends with the awakening cause: no winning team, no victory bonus, shown on the end screen
- [ ] The gauge is visible to all, ghosts included, and hidden by communications
- [ ] Host migration and resume keep the Terror
- [ ] Strings in `en.ts` and `fr.ts`; tests next to the code; a story for the gauge component
