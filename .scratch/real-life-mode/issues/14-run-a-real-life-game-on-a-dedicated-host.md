# 14: Run a real-life game on a dedicated host

**Status:** done

**Blocked by:** 07, 13

## Parent

[Spec](../spec.md)

## What to build

A host can run the game on a device that plays no part in the round, the recommended setup. Creating a real-life game offers the dedicated host first. It takes no place, starts the round, changes the settings and shows a neutral screen, since people stand around it. If it disappears a successor takes over and plays; if it comes back it shows its neutral screen without a place and does not take the game back.

## Acceptance criteria

- [x] Creating a real-life game offers to host without playing, as the recommended choice
- [x] A dedicated host has no badge, role or task, is absent from the roster and from the 4 to 12 count, and is never the successor
- [x] Its screen shows the lobby, bound badges, connections, phase and timers; its snapshot never carries a role, a task or a fate
- [x] It starts the round, changes the settings and names a player's phone as the surveyor
- [x] When it disappears mid-round, the successor becomes a playing host and the round resumes
- [x] When it comes back, it gets the neutral screen without a place
- [x] Covered through the host-game interface and a session test with a dedicated host
- [x] Every player-facing string exists in English and French

## Comments

- A device without a place gets a snapshot stripped by `RealWorld`: no role, task, death, report nor vote. It keeps the winner and the cause of the end, without the players, for the usage records. Checked at every phase in `src/shared/realLife/realResume.test.ts`.
- A session test and a browser scenario run a round on a dedicated host, lose it, and bring it back without a place.
- It names a phone to survey the house, since it cannot scan.
