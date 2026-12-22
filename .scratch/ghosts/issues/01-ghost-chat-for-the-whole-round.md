# 01: Ghost chat for the whole round

**Status:** done

**Blocked by:** None

## Parent

[Spec](../spec.md)

## What to build

A ghost thread owned by the round rather than by the meeting, and the foldable ghost panel that shows it between meetings. The meeting panel shows the same thread to ghosts.

Demoable on its own: two dead players write to each other during play, then carry on in the next meeting.

## Acceptance criteria

- [x] Ghosts and waiting players read and write during play and meetings; the living neither receive nor write
- [x] A new ghost reads the earlier messages of the round
- [x] 200 characters a message, last 50 kept, apart from the living's messages; cleared when a round starts
- [x] The panel folds, shows an unread badge and starts folded on phones; typing does not move the player
- [x] The thread survives host migration and resume; older saved games still load
- [x] World, saved game and session tests; a story for the panel
- [x] Strings in English and French; `docs/rules.md` updated
