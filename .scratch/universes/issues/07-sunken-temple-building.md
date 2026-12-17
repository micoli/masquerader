# 07: The sunken temple building (cosmic horror)

**Status:** ready-for-agent

**Blocked by:** 01, 02, 03

## Parent

[Spec](../spec.md)

## What to build

A `sunken-temple` building, a flooded temple of a cosmic cult, with its rooms, corridors, doors, spawn, task stations, vents and sabotage places. About 8 new props (for instance idol, basin, ritual circle, tentacle) from the props script, reused generic props where fitting, and a fixture model of the new universe for every task kind it uses. Built with `npm run building-editor`. The interface says "cosmic horror", never "Cthulhu" (ADR 0002).

## Acceptance criteria

- [ ] `sunken-temple.json` passes `checkBuilding` and appears in the building vote with its badge
- [ ] A round plays through on it, with bots, tasks and every sabotage kind
- [ ] Uses the horror skins, floors, lighting and fog
- [ ] Name and strings in `en.ts` and `fr.ts`
