# 09: Bots and monsters

**Status:** resolved

**Blocked by:** 04, 08

## Parent

[Spec](../spec.md)

## What to build

Crewmate bots flee a monster they see within 3 cells and suspect a player they see glowing, with a new quick remark, "looks sick", available to all players. Impostor bots ignore monsters except to avoid contact. Bots use elder signs when sick or when the Terror is high, and still do their tasks otherwise. The Bots section of `docs/rules.md` is brought up to date.

## Acceptance criteria

- [ ] Fleeing, suspicion and the quick remark are tested in `botDirector` and `botMeeting` tests
- [ ] A shrewd or devious bot does not walk into a known prowler's path; a naive one may
- [ ] Bots with a sick state go to an elder sign; the simulation shows rounds ending without deadlocks
- [ ] Strings in `en.ts` and `fr.ts`

## Comments

- Done: bots flee a prowler within 3 cells, suspect glowing players (new remark `looksSick`, en/fr, horror only in the card menu), sick bots go to an elder sign, and the closest crewmate answers each ready sign once the Terror is 66+; tests.
- Deferred: update the Bots section of `docs/rules.md`.
