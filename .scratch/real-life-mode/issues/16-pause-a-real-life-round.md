# 16: Pause a real-life round

**Status:** done

**Blocked by:** 07

## Parent

[Spec](../spec.md)

## What to build

A doorbell, a child or an injury must stop everyone. Any player or the host can freeze the round at once from their phone. Every phone shows the pause and who asked for it. Only the host resumes it.

## Acceptance criteria

- [x] Any living player, any ghost and the host can pause during the scatter, the round or a meeting, without a confirmation
- [x] Every phone shows the pause and the name of who asked, with a sound
- [x] No action is accepted and every countdown is frozen, poison, boiler and cooldowns included
- [x] Only the host resumes; the round resumes with a new scatter, a meeting where it stood
- [x] The scan refused during a pause gives the neutral message
- [x] Covered through the host-game interface, including save and restore during a pause
- [x] Every player-facing string exists in English and French

## Comments

- Covered by `src/shared/realLife/realPause.test.ts` and by the browser scenario of a round.
- A pause also closes the station windows, so that the card is seen; the step is played again. Whoever has just died can ask for a pause too: only their name is shown, never their fate.
- The cooldowns go on where they stood after the new scatter.
- The browser scenario got wider time limits: it missed one by a second on a busy machine, then passed unchanged.
