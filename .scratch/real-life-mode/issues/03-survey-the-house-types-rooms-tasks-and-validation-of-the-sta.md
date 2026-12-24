# 03: Survey the house: types, rooms, tasks and validation of the station codes

**Status:** ready-for-agent

**Blocked by:** 02

**Source:** migrated from GitHub issue 23

## Parent

[Spec](../spec.md)

## What to build

The house can be surveyed from a phone. Outside any round, a survey screen lets a surveyor (a connected phone named by the host; the host's own phone when they play, any player's phone when the host is a dedicated one) scan the station codes of the board one by one and give each a type (task station, emergency button, boiler repair A, boiler repair B, communications repair), a room and, for a task station, the task. The survey is a building of its own, sent to the host as it is made, kept on the host's device and used again at every evening, whoever surveyed it; it is validated for playability (an emergency button, task stations that can add up to the total of task difficulty) and shows which mechanics are off because a type is missing. It is copied to the successor when a round starts.

## Acceptance criteria

- [ ] The surveyor scans, types, names and edits station codes, and can retype or delete one
- [ ] The host names the surveyor; with a dedicated host, a player's phone surveys and the host receives and keeps the survey
- [ ] Only the named surveyor can change the survey
- [ ] The survey says which mechanics (boiler, communications) are off for want of a code
- [ ] A survey missing an emergency button, or whose task stations cannot add up to the total of difficulty, is refused for a round, with the reason shown
- [ ] Fewer task stations than players only gives a warning
- [ ] The tasks of every universe are offered
- [ ] The survey survives closing the browser and is offered again for the next game
- [ ] The survey is part of the replicated game state, so a successor has it
- [ ] The validation is covered by a table of good and bad surveys
- [ ] Every player-facing string exists in English and French
