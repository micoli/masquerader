# 07: Meetings at the meeting point, with votes on the phones

**Status:** done

**Blocked by:** 06

**Source:** migrated from GitHub issue 27

## Parent

[Spec](../spec.md)

## What to build

Meetings take place for real, and the phones carry the vote. A report, or a scan of the emergency button code, makes every phone vibrate and name the meeting point. A gathering of 60 s at most runs, cut short when every connected living player says they are there, then the discussion (spoken, with no chat and no voice chat), then the vote on the phones with the skip option, then the ejection. Nobody checks who has arrived, and someone absent still votes. Ghosts do not vote. The emergency button follows its own cooldown, and a meeting resets the cooldowns as in the 3D game.

## Acceptance criteria

- [x] A report and the emergency button code both start a meeting; the button works once per player and round, obeys its cooldown and is locked during a boiler sabotage
- [x] No action is accepted and every countdown is frozen from the call to the end of the scatter that follows the meeting
- [x] The vote does not wait for away players
- [x] Every phone sounds, vibrates where it can (not on an iPhone) and names the meeting point, then shows the gathering countdown, the discussion, the vote and the result
- [x] Gathering and discussion times come from the real-life game's settings
- [x] Skip, ties and ejection work as in the 3D game; ghosts and the dead do not vote
- [x] No chat, quick remark or voice chat exists in a real-life meeting
- [x] The pure meeting rules are shared with the 3D game; its tests still pass
- [x] Covered through the host-game interface, including save and restore mid-vote
- [x] Every player-facing string exists in English and French

## Comments

- The meeting is the one of the 3D game (`src/shared/rules/meeting.ts`), which now only asks for the three settings it uses; its tests are unchanged. The gathering and the emergency button are in `RealWorld`, covered by `src/shared/realLife/realMeetings.test.ts`.
- The gathering lasts 60 s at most (`GATHERING_SECONDS`): it has a single choice, so it is not shown among the settings.
- The lock of the button during a boiler sabotage comes with ticket 10.
- The phones ring three times when a meeting is called, and never for a kill.
