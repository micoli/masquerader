# 10: Boiler and communications sabotages with repair codes

**Status:** done

**Blocked by:** 08

**Source:** migrated from GitHub issue 30

## Parent

[Spec](../spec.md)

## What to build

Impostors can sabotage the boiler and the communications. The boiler ends the round in favour of the impostors unless two players scan repair code A and repair code B within the time (60, 90, 120 or 180 s, 90 by default), in any order and not necessarily together. The communications hide the task list and the crew progress from the phones until someone scans the repair code. Only one sabotage at a time, with the usual cooldown; a dead impostor can still sabotage. A sabotage whose repair code is missing from the survey is turned off and not offered.

## Acceptance criteria

- [x] The boiler is repaired only by two distinct players scanning A and B in the time, and explodes otherwise with the right victory cause
- [x] The communications hide the task list and crew progress, and a scan of their repair code restores them
- [x] Sabotage buttons appear for impostors only, and only for sabotages the survey allows
- [x] Cooldowns and the one-at-a-time rule follow the shared sabotage rules where they can
- [x] Covered through the host-game interface, including save and restore during a sabotage
- [x] Every player-facing string exists in English and French

## Comments

- The countdown and the two-player rule are those of the shared `Sabotage`; who scanned which code is kept by `RealWorld`. Covered by `src/shared/realLife/realSabotage.test.ts`.
- The hidden panel is used with two fingers: one holds it open, the other taps, so its buttons react to the press and not to a click.
- Each phone shows which boiler code has been scanned, never by whom.
