# 05: Do tasks by scanning station codes

**Status:** ready-for-agent

**Blocked by:** 04, 15

**Source:** migrated from GitHub issue 25

## Parent

[Spec](../spec.md)

## What to build

Crewmates can do their tasks by walking to station codes. Each crewmate is given tasks of the same total difficulty as the others, drawn among the stations of the survey. A step is done by scanning the station code, then playing its station window on the phone; several players may use one code. Each task kind says whether it can be played in real life: the candelabra is left out, there are no visual tasks, and a delivery is a scan of one code then another. The crew progress is shown on the phones. In the lobby a player can try a station window by scanning its code, with no effect on any round.

## Acceptance criteria

- [ ] An impostor can open and play the station windows of their own list; the step looks done to them and never counts
- [ ] Every player is given the same total task difficulty, drawn only among the stations of the survey
- [ ] Scanning a code of one's own task opens its station window; a code with no task of theirs gives the neutral message
- [ ] Completing a step moves the crew progress; a delivery needs both codes in order
- [ ] A task kind not playable in real life is never offered, by an explicit field and not a hard-coded list
- [ ] Practice in the lobby opens a station window without counting
- [ ] Covered through the host-game interface, including a round saved and restored mid-task
- [ ] Every player-facing string exists in English and French
