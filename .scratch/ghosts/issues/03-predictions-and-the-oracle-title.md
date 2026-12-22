# 03: Predictions and the Oracle title

**Status:** ready-for-agent

**Blocked by:** None. The panel is shared with 01: whichever comes second extends it.

## Parent

[Spec](../spec.md)

## What to build

The two predictions of a ghost, judged by the host, shown live to the other ghosts and rewarded at the end of the round.

Demoable on its own: die, predict the next victim and the next ejected player, and see the count and the title on the end screen.

## Acceptance criteria

- [ ] The next victim counts only when held for at least 10 s before the murder; a heartbreak does not resolve it
- [ ] The next ejected can be a player or nobody, and locks when voting opens, or when the meeting starts without a discussion
- [ ] A resolved prediction is cleared; one still open at the end is ignored
- [ ] Only human ghosts predict, dead impostors included; the living receive nothing before the end
- [ ] The ghosts see each other's predictions live
- [ ] The score is unchanged; Oracle goes to the most right predictions, at least two, ties shared; the end screen shows the count
- [ ] Predictions, held time and counts survive host migration and resume; older saved games still load
- [ ] World, titles, saved game and session tests; stories for the picker and the end screen
- [ ] Strings in English and French; `docs/rules.md` updated
