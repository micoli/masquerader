# 11: Special roles aimed by scanning, without position or sight

**Status:** ready-for-agent

**Blocked by:** 07

**Source:** migrated from GitHub issue 31

## Parent

[Spec](../spec.md)

## What to build

The special roles that need neither a position nor a sight work in real life. A power aimed at a player is a scan of their back code, one aimed at a room is a scan of that room's station code, and one without target is a button, each with the power's usual use limit or cooldown. Candidates: Bodyguard, Fortune teller, Jester, Lovers and the like. Each role is checked one by one against what it needs; any role that depends on a position or a sight stays greyed in the lobby with its reason. The notebook shows the results of a power.

## Acceptance criteria

- [ ] Each kept role has its power working through scans or a button, and its limits respected
- [ ] The list of kept roles is explicit, with the reason for each role left out
- [ ] A refused power scan gives the same neutral message as any other refusal
- [ ] The notebook shows results to the owner only
- [ ] Lovers die together, with the same fate as in the 3D game
- [ ] Covered through the host-game interface, one scenario per kept role
- [ ] Every player-facing string exists in English and French
