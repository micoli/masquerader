# 06: The station building (science fiction)

**Status:** ready-for-agent

**Blocked by:** 01, 02, 03

## Parent

[Spec](../spec.md)

## What to build

A `station` building, a space station with its rooms, corridors, doors, spawn, task stations, vents and sabotage places. About 8 new props (for instance console, airlock, cryo pod, hologram, reactor) from the props script, reused generic props where fitting, and a fixture model of the new universe for every task kind it uses. Built with `npm run building-editor`.

## Acceptance criteria

- [ ] `station.json` passes `checkBuilding` and appears in the building vote with its badge
- [ ] A round plays through on it, with bots, tasks and every sabotage kind
- [ ] Uses the science-fiction skins, floors and lighting
- [ ] Name and strings in `en.ts` and `fr.ts`; glossary term already defined
