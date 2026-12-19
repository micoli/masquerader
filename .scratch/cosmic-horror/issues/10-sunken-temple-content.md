# 10: Cosmic horror content of the sunken temple

**Status:** resolved

**Blocked by:** 02, 03, 06

## Parent

[Spec](../spec.md)

## What to build

Fill the `sunken-temple` building with what the rules need: three elder signs, spawn points for every monster kind and the tentacles, placed so the building stays playable. Add the matching props to the generator (altar, basin, sign) and check the building passes the playability check with them. Play a full round in the simulation and by hand.

## Acceptance criteria

- [ ] The temple file validates and passes `checkBuilding`
- [ ] Every elder sign and spawn point is reachable and in a different room where required
- [ ] A simulated round at each Dread level ends (victory, awakening or timeout) without a stuck state
- [ ] Props come from the generator; `npm run lint`, `npm test` and `npm run build` pass

## Comments

- Done: temple signs and spawn points validate (`checkBuilding`), simulated rounds at each Dread level (`src/shared/sim/horror.test.ts`) end or time out with no broken rule.
- Deferred: the models (sculta, to validate by the maintainer); elder signs and spawn points in the building editor; the 3 s tracing window.
