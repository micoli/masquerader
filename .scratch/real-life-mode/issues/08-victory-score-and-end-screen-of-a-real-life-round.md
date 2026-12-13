# 08: Victory, score and end screen of a real-life round

**Status:** ready-for-agent

**Blocked by:** 05, 07

**Source:** migrated from GitHub issue 28

## Parent

[Spec](../spec.md)

## What to build

A round ends and is scored. The round ends when the crew progress is complete, when every impostor is ejected, or when the impostors match the living crewmates. Every phone then shows the victory and the roles, and the players gather at the meeting point. The score counts tasks, right votes, murders and sabotages as in the 3D game, and the titles Best worker and Best detective are shown; the titles that depend on quick remarks do not exist in this mode.

## Acceptance criteria

- [ ] Each victory cause ends the round with the right result on every phone
- [ ] The end screen lists roles and fates, the score and the two titles, without the sections that do not apply
- [ ] The score uses the shared scoring rules
- [ ] Returning to the lobby clears the badge bindings and keeps the survey
- [ ] Covered through the host-game interface for each victory cause
- [ ] Every player-facing string exists in English and French
