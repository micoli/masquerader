# 06: Kill and report by scanning back codes

**Status:** ready-for-agent

**Blocked by:** 04, 15

**Source:** migrated from GitHub issue 26

## Parent

[Spec](../spec.md)

## What to build

An impostor can kill and a body can be reported. An impostor scans the back code of a living non-impostor, once the kill cooldown is over; the victim's phone shows at once, silently, that they are dead, the killer touches their shoulder and they sit where they are, back code visible. Scanning the back code of a dead player is a report. Every scan that does nothing (cooldown, target is an impostor or already dead, scanner is a crewmate) gives the same neutral message, so a failure never reveals a role. Ghosts keep their tasks. A report only announces the meeting here; the meeting itself is another ticket.

## Acceptance criteria

- [ ] A kill needs the cooldown to be over, a living non-impostor target and an impostor scanner
- [ ] The victim sees their death at once, without a sound, and does tasks again as a ghost after the next meeting
- [ ] Reporting a body is a scan of the back code of a dead player not yet announced, after a confirmation; an announced one gives the neutral message
- [ ] An away player can be killed and reported
- [ ] All refusals produce the same message and the same timing as seen from the scanner
- [ ] Nothing in any snapshot tells a player the role of another before the end
- [ ] Covered through the host-game interface, including save and restore after a kill
- [ ] Every player-facing string exists in English and French
