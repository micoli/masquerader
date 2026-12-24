# 09: Poison by scanning a back code

**Status:** ready-for-agent

**Blocked by:** 06

**Source:** migrated from GitHub issue 29

## Parent

[Spec](../spec.md)

## What to build

The Poisoner works in real life. It scans a back code like a kill, with the kill cooldown; the victim's phone shows a countdown of the delay set by the host (20 s by default), rings when it ends, then they die and must stop where they stand, with their back code visible. The countdown only runs during a round, not during a meeting, and the victim can still talk and vote meanwhile.

## Acceptance criteria

- [ ] A poison scan obeys the same rules and the same neutral refusal as a kill
- [ ] The victim sees the countdown, and dies when it ends; their phone rings then, not before
- [ ] The countdown stops from the call of a meeting to the end of the scatter, and during a pause
- [ ] A poisoned player can still vote and be ejected before the end of the countdown
- [ ] Covered through the host-game interface, including save and restore mid-countdown
- [ ] Every player-facing string exists in English and French
