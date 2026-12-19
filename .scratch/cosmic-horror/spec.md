# Cosmic horror

**Status:** ready-for-agent

The horror universe brings monsters and a Terror gauge to every round played in its buildings. If the Terror fills up, Cthulhu awakens and nobody wins. See `GLOSSARY.md` (Monster, Terror, Awakening, Prowler, Infection, Lost, Madness creature, Tentacle, Mimic, Dread, Elder sign, Seal keeper), the "Cosmic horror" section of `docs/rules.md` and [ADR 0015](../../docs/adr/0015-horror-universe-sets-the-rules.md).

This feature supersedes the "purely visual" decision of the [universes spec](../universes/spec.md) for the horror universe only.

## Decisions

- The rules apply to every building whose universe is `horror`; the other universes are unchanged. The host only chooses Dread (calm, normal, relentless).
- Monsters are not players: no colour, vote or roster place; neither killed nor ejected. Four kinds: prowler, madness creature, tentacle, mimic.
- The Terror rises with time and monsters' actions only, never with deaths or ejections; it falls with elder signs. Thresholds at 33, 66 and 90; the awakening at 100 ends the round with no winner.
- Infection comes from the prowler alone: carrier (60 s), symptoms (90 s), then lost, which is permanent. A lost impostor keeps the kill, vents and sabotages.
- Tutorial, practice and real-life mode have no monsters.
- Everything a guest must see (Terror, monsters, infection stages, hallucinations) goes through the replication of `src/net`; the brains of monsters are not replicated, like the bots' (ADR 0012); host migration keeps working (ADR 0009). Telemetry carries no names (ADR 0010).
- No game rule in `src/ui` or `src/game`; every string in `en.ts` and `fr.ts`.

## Issues

See `issues/`: 01 and 02 are the Terror and the elder signs, 03 the monster base, 04 to 08 the kinds and the thresholds, 09 the bots, 10 the temple's content.
