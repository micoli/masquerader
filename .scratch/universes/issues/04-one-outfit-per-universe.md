# 04: One outfit per universe, sent to the host and worn by building

**Status:** ready-for-agent

**Blocked by:** 01

## Parent

[Spec](../spec.md)

## What to build

A player has one outfit per universe. Every player sends them all to the host, which picks the one of the building's universe and replicates it to guests; if the vote changes universe in the lobby, the worn outfit follows. Saved outfits are kept per universe. Existing saved outfits and current outfits become `historical`; the other universes start on a random ready-made outfit. The outfit screen lets the player switch universe to edit that universe's outfit.

## Acceptance criteria

- [ ] The outfit of the building's universe is the one drawn on every client, including after a vote that changes universe
- [ ] A round saved and a host migration keep the outfits (ADR 0009 and 0011)
- [ ] Existing local data migrates to `historical` without loss; the other universes start on a ready-made outfit
- [ ] Saved outfit slots are per universe
- [ ] Telemetry carries no outfit nor name (ADR 0010)
- [ ] Covered through the host-game interface; strings in `en.ts` and `fr.ts`
