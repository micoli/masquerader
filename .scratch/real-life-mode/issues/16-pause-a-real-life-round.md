# 16: Pause a real-life round

**Status:** ready-for-agent

**Blocked by:** 07

## Parent

[Spec](../spec.md)

## What to build

A doorbell, a child or an injury must stop everyone. Any player or the host can freeze the round at once from their phone. Every phone shows the pause and who asked for it. Only the host resumes it.

## Acceptance criteria

- [ ] Any living player, any ghost and the host can pause during the scatter, the round or a meeting, without a confirmation
- [ ] Every phone shows the pause and the name of who asked, with a sound
- [ ] No action is accepted and every countdown is frozen, poison, boiler and cooldowns included
- [ ] Only the host resumes; the round resumes with a new scatter, a meeting where it stood
- [ ] The scan refused during a pause gives the neutral message
- [ ] Covered through the host-game interface, including save and restore during a pause
- [ ] Every player-facing string exists in English and French
