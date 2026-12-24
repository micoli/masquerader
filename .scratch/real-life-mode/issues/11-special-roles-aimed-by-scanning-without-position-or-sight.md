# 11: Special roles aimed by scanning, without position or sight

**Status:** done

**Blocked by:** 05, 07, 09, 10

**Source:** migrated from GitHub issue 31

## Parent

[Spec](../spec.md)

## What to build

The special roles that need neither a position nor a sight work in real life. A power aimed at a player is armed in the hidden panel then used by a scan of their back code, and one without target is a button, each with the power's usual use limit or cooldown. Kept: Bodyguard (picks from a list), Fortune teller, Firefighter (scans both boiler codes), Penitent, Archivist, Pickpocket, Jester, Blackmailer, Gambler and the lovers, plus the Poisoner of ticket 09. The others stay greyed in the lobby with their reason, given in `docs/real-life.md`. The notebook shows the results of a power.

## Acceptance criteria

- [x] Each kept role has its power working through scans or a button, and its limits respected
- [x] The list of kept roles is explicit, with the reason for each role left out
- [x] An armed power is used by the next scan instead of a kill, and disarmed by it
- [x] A lover who dies of grief is told by a ring
- [x] A refused power scan gives the same neutral message as any other refusal
- [x] The notebook shows results to the owner only
- [x] Lovers die together, with the same fate as in the 3D game
- [x] Covered through the host-game interface, one scenario per kept role
- [x] Every player-facing string exists in English and French

## Comments

- Covered by `src/shared/realLife/realRoles.test.ts`, one scenario per role. The left-out roles and their reasons are in `src/shared/realLife/realRoles.ts`.
- The votes seen by the archivist and the bet of the gambler are in the hidden panel: around a real table, the screens can be seen.
- An armed power is only used up by a badge someone else wears; a station scanned meanwhile leaves it armed. A power refused by the rules is disarmed but not spent.
- The hidden panel covers the scan button while it is held, so that its buttons stay within reach of the other hand.
