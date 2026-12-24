# 08: Victory, score and end screen of a real-life round

**Status:** done

**Blocked by:** 05, 07

**Source:** migrated from GitHub issue 28

## Parent

[Spec](../spec.md)

## What to build

A round ends and is scored. The round ends when the crew progress is complete, when every impostor is ejected, or when the impostors match the living crewmates. Every phone then shows the victory and the roles, and the players gather at the meeting point. The score counts tasks, right votes, murders and sabotages as in the 3D game, and the titles Best worker and Best detective are shown; the titles that depend on quick remarks do not exist in this mode.

## Acceptance criteria

- [x] Each victory cause ends the round with the right result on every phone
- [x] The end screen lists roles and fates, the score and the two titles, without the sections that do not apply
- [x] The score uses the shared scoring rules
- [x] Returning to the lobby keeps the badge bindings and the survey
- [x] Covered through the host-game interface for each victory cause
- [x] Every player-facing string exists in English and French

## Comments

- Verdict, record and scoring are the shared ones; only the titles are filtered. Covered by `src/shared/realLife/realVictory.test.ts`.
- Removing an away player during a round already counts as a desertion here; the warning to the host is part of ticket 12.
