# 05: Terror thresholds

**Status:** resolved

**Blocked by:** 01

## Parent

[Spec](../spec.md)

## What to build

At 33, whispers and flickering lights (presentation only). At 66, everyone's sight shortens by 15 % (on top of the lights sabotage), prowlers go 20 % faster, and the tentacles wake up. At 90, doors shut at random, 10 s at a time. The thresholds are rules in `src/shared`; `src/game` only draws and plays the sound.

## Acceptance criteria

- [ ] Each threshold applies once crossed and stops if the Terror falls below it again
- [ ] The sight reduction stacks with the lights sabotage
- [ ] Random doors respect the existing door rules and never trap a player (checked in the simulation)
- [ ] Strings and audio cues in place; tests next to the code

## Comments

- Done: sight x0.85 from 66 (stacks with lights), random doors every 30 s from 90, light flicker from 33 in the renderer, tests. Prowler speed +20 % and tentacle waking at 66 come with issues 04 and 06 (they read `TERROR_WAKING`).
- Deferred: whisper audio cue at 33.
