# 02: Elder signs

**Status:** ready-for-agent

**Blocked by:** 01

## Parent

[Spec](../spec.md)

## What to build

Buildings of the horror universe list three elder signs, each in a different room, in their JSON and in the building editor. A living player (impostors included) can trace one in a short station window (about 3 s); it takes 10 off the Terror, gives 2 points of score, then recharges for 60 s for everyone. Ghosts cannot use it. The Seal keeper title goes to the players who used the most signs, at least two.

## Acceptance criteria

- [ ] The building schema and the editor accept and place elder signs; `checkBuilding` refuses a horror building without three reachable signs in three rooms
- [ ] Using a sign takes 10 off the Terror, scores 2, and starts a 60 s recharge shared by all
- [ ] The station window, strings in `en.ts` and `fr.ts`, and a story next to it
- [ ] The Seal keeper title is awarded as described and not shown when nobody earned it
- [ ] Tests for the Terror drop, the recharge and the title
