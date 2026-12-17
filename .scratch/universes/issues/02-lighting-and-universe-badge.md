# 02: Lighting profile per universe and universe badge in the building vote

**Status:** ready-for-agent

**Blocked by:** 01

## Parent

[Spec](../spec.md)

## What to build

The renderer picks background, ambient light, sun and fog from the universe of the building, in `src/game` only. Historical keeps today's values; science fiction gets a cold bluish light, horror a dark greenish light with fog. The building vote shows the universe of each building as a badge.

## Acceptance criteria

- [ ] Historical buildings render exactly as before
- [ ] Each universe has its own lighting profile, chosen from the building, with no rule in `src/ui` or `src/game` beyond presentation
- [ ] The vote card shows a universe badge, with strings in `en.ts` and `fr.ts`
- [ ] A story for the badge component next to it
