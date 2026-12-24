# 03: Survey the house: types, rooms, tasks and validation of the station codes

**Status:** done

**Blocked by:** 02

**Source:** migrated from GitHub issue 23

## Parent

[Spec](../spec.md)

## What to build

The house can be surveyed from a phone. Outside any round, a survey screen lets a surveyor (a connected phone named by the host, their own or another player's) scan the station codes of the board one by one and give each a type (task station, emergency button, boiler repair A, boiler repair B, communications repair), a room and, for a task station, the task. The survey takes the place of a building, is sent to the host as it is made, kept on the host's device and used again at every evening, whoever surveyed it; it is validated for playability (an emergency button, task stations that can add up to the total of task difficulty) and shows which mechanics are off because a type is missing. It is copied to the successor when a round starts.

## Acceptance criteria

- [x] The surveyor scans, types, names and edits station codes, and can retype or delete one
- [x] The host names the surveyor, on any connected phone; the host receives and keeps the survey
- [x] Only the named surveyor can change the survey
- [x] The survey says which mechanics (boiler, communications) are off for want of a code
- [x] A survey missing an emergency button, or whose task stations cannot add up to the total of difficulty, is refused for a round, with the reason shown
- [x] Fewer task stations than players only gives a warning
- [x] The tasks of every universe are offered
- [x] The survey survives closing the browser and is offered again for the next game
- [x] The survey is part of the replicated game state, so a successor has it
- [x] The validation is covered by a table of good and bad surveys
- [x] Every player-facing string exists in English and French

## Comments

- Rules in `src/shared/realLife/survey.ts`, kept on the host's device by `src/net/surveyStore.ts`. A new code offers the use printed on it, the last room, and a task the house does not have yet.
- A use other than a task belongs to one code: giving it to another code takes it from the first.
- Deliveries go by two codes; a lone one is only a warning.
