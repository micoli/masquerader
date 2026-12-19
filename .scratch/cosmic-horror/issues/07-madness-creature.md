# 07: Madness creature

**Status:** resolved

**Blocked by:** 03

## Parent

[Spec](../spec.md)

## What to build

A slow monster with an aura of about 4 cells. Inside it, a player's sight shortens, names and colours of the others blur, and a single player may be shown a false body, seen by no one else. Reporting a false body calls no meeting and adds 5 to the Terror. Each player inside the aura adds 0.05 per second to the Terror. The false body and the blur are sent only to the player concerned, like a secret role.

## Acceptance criteria

- [ ] Aura effects apply and stop at the edge; nobody else gets the false body
- [ ] A false report calls no meeting and adds 5 to the Terror; a real body is unaffected
- [ ] Ghosts are not affected but see the creature
- [ ] Host migration keeps the creature; strings in `en.ts` and `fr.ts`; tests next to the code

## Comments

- Done: slow drifting creature (40 % speed), 4-cell aura: sight x0.6, others' names and colours blurred for the player inside, a false body shown to that player alone after 8 s (20 s lifetime); reporting it calls no meeting and adds 5 to the Terror; +0.05 Terror per second per player in the aura; ghosts and waiting players unaffected; tests.
- Deferred: the model (sculta, to validate).
