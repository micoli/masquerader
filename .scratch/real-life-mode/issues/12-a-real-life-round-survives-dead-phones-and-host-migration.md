# 12: A real-life round survives dead phones and host migration

**Status:** ready-for-agent

**Blocked by:** 09, 10, 11, 16

**Source:** migrated from GitHub issue 32

## Parent

[Spec](../spec.md)

## What to build

A real-life round survives its accidents. A player whose phone dies takes their place back through their rejoin link on another device, with their badge still pinned and their role and tasks intact; a place left away is kept until the host removes it. When the host disappears, the successor takes over with the survey, the roles, the tasks, the bodies, the sabotages and any countdown, and the round resumes. A host that comes back yields. The whole round is checked end to end after save and restore at each phase.

## Acceptance criteria

- [ ] Rejoin on another device restores the role, tasks, ghost state and badge binding
- [ ] Host migration mid-round resumes every phase (scatter, tasks, gathering, discussion, vote, pause, poison, sabotage)
- [ ] The successor is chosen as in the 3D game and shown in the roster
- [ ] During a round the host can remove an away player after a warning; it counts as a desertion and victory is checked
- [ ] The tasks of an away player still count in the crew progress until then
- [ ] A resumed game after nobody could take over marks the other humans as away
- [ ] Save and restore round-trips are tested at each phase through the host-game interface
- [ ] The home screen offers the mode to everyone, without `?irl`
- [ ] No ticket's behaviour regresses; the 3D game's tests pass
