# 07: Meetings at the meeting point, with votes on the phones

**Status:** ready-for-agent

**Blocked by:** 06

**Source:** migrated from GitHub issue 27

## Parent

[Spec](../spec.md)

## What to build

Meetings take place for real, and the phones carry the vote. A report, or a scan of the emergency button code, makes every phone vibrate and name the meeting point. A gathering of 60 s at most runs, cut short when every connected living player says they are there, then the discussion (spoken, with no chat and no voice chat), then the vote on the phones with the skip option, then the ejection. Nobody checks who has arrived, and someone absent still votes. Ghosts do not vote. The emergency button follows its own cooldown, and a meeting resets the cooldowns as in the 3D game.

## Acceptance criteria

- [ ] A report and the emergency button code both start a meeting; the button works once per player and round, obeys its cooldown and is locked during a boiler sabotage
- [ ] No action is accepted and every countdown is frozen from the call to the end of the scatter that follows the meeting
- [ ] The vote does not wait for away players
- [ ] Every phone sounds, vibrates where it can (not on an iPhone) and names the meeting point, then shows the gathering countdown, the discussion, the vote and the result
- [ ] Gathering and discussion times come from the real-life game's settings
- [ ] Skip, ties and ejection work as in the 3D game; ghosts and the dead do not vote
- [ ] No chat, quick remark or voice chat exists in a real-life meeting
- [ ] The pure meeting rules are shared with the 3D game; its tests still pass
- [ ] Covered through the host-game interface, including save and restore mid-vote
- [ ] Every player-facing string exists in English and French
