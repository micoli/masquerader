# 07: Madness creature

**Status:** ready-for-agent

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
