# 04: Prowler and infection

**Status:** resolved

**Blocked by:** 02, 03

## Parent

[Spec](../spec.md)

## What to build

The prowler goes at 70 % of a player's speed, is blocked by shut doors, and is placed at the spawn point farthest from the players at the start and again after each meeting. A player within 1 cell for 1.5 s is infected, crewmate or impostor, unless protected by a bodyguard. Stages: carrier (60 s, invisible), symptoms (90 s: others see a glow, the sick player sees poorly without being told) and lost (permanent: no tasks, vote or voice; a lost crewmate's steps leave the crew progress; a lost impostor keeps the kill, vents and sabotages). Stages stand still during a meeting. Using an elder sign cures stages 1 and 2 (5 more off the Terror, 3 points, 60 s of immunity); stage 3 cannot be cured. Each infected player adds 0.1 per second to the Terror. The fortune teller also learns whether the player they draw is infected at stage 1 or 2. Ghosts are never infected.

## Acceptance criteria

- [ ] Contact, protection, stage timing and the stopped clock in a meeting are tested
- [ ] A lost player cannot do tasks, vote or speak; the crew progress total drops accordingly
- [ ] A lost impostor can still kill, vent and sabotage
- [ ] Cure at an elder sign, with immunity, and no cure at stage 3
- [ ] The glow and the blurred sight are only visible as described, and are replicated; host migration keeps the stages
- [ ] Strings in `en.ts` and `fr.ts`

## Comments

- Done: prowler (70 % speed, doors stop it, hunts by difficulty, infects within 1 cell for 1.5 s, bodyguard foils it), infection stages with the lost state, cure at an elder sign with immunity, Terror feed, fortune teller reads it, glow, blurred view, lost banner, tests.
- Deferred: the speed boost at 66 is wired (`TERROR_WAKING`); the glow and blur have no story yet.
