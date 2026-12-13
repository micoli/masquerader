# Real-life mode: play Masquerader in a real house with QR codes

**Status:** ready-for-agent

**Source:** migrated from GitHub issue 20

## Problem Statement

Masquerader is played entirely on screen, in a 3D building. A group of friends gathered in one house cannot use it to play the game in the house itself: they would rather walk through the rooms, see each other, whisper and stand behind someone, than steer an avatar. Nothing in the game lets a real room, a real task spot or a real back stand for the 3D ones.

## Solution

A **real-life mode**, chosen when the game is created. The players walk through a real house. Printed QR codes stand in for what the 3D building offers:

- **Station codes** are placed in the rooms of the house. A host walks through the house once (the **survey**), scans each code and tells the game which room it is in and which task, or which other role (emergency button, boiler repair, communications repair, meeting point), it stands for. Crewmates scan a station code to do a task step, and play its station window on their phone.
- **Back codes** are numbered badges pinned to each player's back. An impostor scans a victim's back code to kill or poison them; a body is reported by scanning the dead player's back code. Powers aimed at a player work the same way.
- Meetings take place for real at the meeting point; the phones only show the countdown and the vote.

Everything that depends on space (sight, doors, vents, lights, bots, voice chat, trail and alibis) is left out. The game keeps tasks, kills, poison, reports, the emergency button, meetings, votes, the boiler and communications sabotages, the special roles that need neither a position nor a sight, and the score.

The design is written in the real-life rules document and in ADR 0013 (a separate world without geometry).

## User Stories

1. As a host, I want to choose the real-life mode when I create a game, so that my friends and I can play in the house.
2. As a host, I want the mode fixed for the whole game, so that nobody ends up in a half 3D, half real round.
3. As a host, I want a phone to run a survey of the house, so that the game knows where the station codes are even when I am a dedicated host.
71. As a host, I want to name which connected phone is the surveyor, so that nobody else can change the survey.
4. As a host, I want to scan each printed station code and give it a type, a room and, for a task, the task, so that the game matches the house.
5. As a host, I want the types task station, emergency button, boiler repair A, boiler repair B, communications repair and meeting point, so that the mechanics I want have a place.
6. As a host, I want the survey to tell me which mechanics are turned off because a type is missing, so that I am not surprised during the round.
7. As a host, I want the game to refuse to start unless there are enough task stations for the players, an emergency button and a meeting point, so that a round is always playable.
8. As a host, I want the survey kept on my device and used again at every evening, so that I do not walk through the house each time.
9. As a host, I want the survey copied to my successor when a round starts, so that a host migration does not lose the house.
10. As a host, I want to rename or retype a station code later, so that I can fix a mistake without starting over.
11. As a host, I want to start a round only when every player has scanned their badge, so that nobody is left without a place.
12. As a host, I want 4 to 12 human players and no bots, so that the game fits the number of badges and a real house.
13. As a host, I want to play on my own phone like the others, so that I am a player too.
67. As a host, I want to run the game on a fixed device that is not a player, such as a plugged-in desktop, so that a sleeping phone or a weak connection no longer stops the game.
68. As a dedicated host, I want to take no place (no badge, no role, no tasks, not counted in the 4 to 12 players), so that all the seats are for people walking through the house.
69. As a dedicated host, I want my screen to show only the lobby, the bound badges, who is connected, the phase and the timers, so that people standing around it learn nothing about roles, tasks or fates.
70. As a player, I want a successor to take over and play if the dedicated host disappears, so that the round does not end.
14. As a player, I want to scan my own badge in the lobby, so that it is bound to my place, my colour and my role for this game.
15. As a player, I want the binding forgotten after the game, so that the same badges can be used again.
16. As a player, I want my role shown on my phone at the start of a round, so that nobody else sees it.
17. As a player, I want to pin my badge on my back only after seeing my role, so that I do not give it away while reading.
18. As a player, I want a 30 s countdown after the roles are shown, so that everyone can scatter before the cooldowns start.
19. As a player, I want the scanner to open from a button and close after one reading, so that my battery lasts.
20. As a player, I want the camera permission asked in the lobby, so that I am not interrupted during a round.
21. As a player, I want the same neutral message whenever a scan does nothing, so that a failure never reveals a role or a cooldown.
22. As a crewmate, I want to receive tasks of the same total difficulty as the other crewmates, so that the work is fair.
23. As a crewmate, I want my tasks drawn among the stations of the survey, so that they are in rooms that exist.
24. As a crewmate, I want to scan a station code and play its station window on my phone, so that I do a task step in the right room.
25. As a crewmate, I want several players to use one station code, so that a few codes serve a whole table.
26. As a crewmate, I want a delivery to be a scan of one code and then another, so that I really carry something between two rooms.
27. As a crewmate, I want only the 2D station windows to be offered, so that no task needs a 3D world.
28. As a crewmate, I want the crew progress shown on my phone, so that I know how close the crew is to winning.
29. As a crewmate, I want to see other players working on a task for real, so that I can clear them without any visual task.
30. As an impostor, I want to kill by scanning a living non-impostor's back code, so that I must really stand behind them.
31. As an impostor, I want my kill to follow the kill cooldown, so that I cannot kill in a row.
32. As an impostor, I want the scan of a fellow impostor to be refused, so that I do not kill my side by accident.
33. As a poisoner, I want my scan to start a countdown of 20 s on my victim, so that I can walk away before they die.
34. As an impostor, I want to sabotage the boiler and the communications from my phone, so that I can disrupt the crew from afar.
35. As an impostor, I want a dead impostor to be able to sabotage still, so that I stay useful as a ghost.
36. As a victim, I want my phone to tell me at once that I am dead, so that I stop playing as a living player.
37. As a poisoned victim, I want a countdown on my phone, so that I know when I must stop.
38. As a dead player, I want to stay where I died with my back code visible, so that my body can be found and reported.
39. As a ghost, I want to keep walking and doing my tasks, so that I still help the crew.
40. As a ghost, I want to stay silent in meetings, so that I do not give anything away; I accept that nothing enforces it.
41. As a player, I want to report a body by scanning the back code of a dead player, so that the meeting starts where it was found.
42. As a player, I want to call a meeting by scanning the emergency button code, so that I can act on a suspicion.
43. As a player, I want all phones to vibrate and name the meeting point when a meeting starts, so that everyone knows where to go.
44. As a player, I want a gathering time of 60 s before the discussion, so that everyone can reach the meeting point.
45. As a player, I want to discuss out loud, so that the meeting is the same as around a real table.
46. As a player, I want to vote on my phone, with the option to skip, so that the vote is secret and counted for me.
47. As a player, I want a player who has not arrived to still be able to vote, so that nobody is blocked by a missing body.
48. As a player, I want the ejection to be shown on every phone, so that the result is clear.
49. As a player, I want the boiler to be repaired by two players scanning code A and code B within the time, so that it takes real teamwork.
50. As a player, I want the communications sabotage to hide the task list and the crew progress from the phones, so that the crew has to repair it.
51. As a player, I want to repair the communications by scanning their repair code, so that the sabotage can end.
52. As a player with a special role, I want my power aimed at a player to be a scan of their back code, so that it matches my kill-like actions.
53. As a player with a special role, I want only the roles that need neither a position nor a sight to be offered, so that no role is broken by the missing world.
54. As a host, I want the other roles greyed in the lobby of a real-life game, so that I do not choose one that cannot work.
55. As a player, I want to try a station window by scanning its code in the lobby, with no effect on the round, so that I learn the task.
56. As a player, I want my place kept when my phone dies, so that I can rejoin from another device with my rejoin link.
57. As a player, I want my badge to stay pinned after a rejoin, so that nothing changes for the others.
58. As a player, I want a place left away to be handled as in the 3D game, so that the round goes on.
59. As a host, I want the game to survive my phone dying, so that a successor resumes the round, as in the 3D game.
60. As a player, I want the end of the round to show the victory and every role on all phones, so that we can talk about it.
61. As a player, I want a score with tasks, right votes, murders and sabotages, so that the results are as in the 3D game.
62. As a player, I want the titles Best worker and Best detective, so that good play is recognised.
63. As a player, I want the quick remarks, alibis, contradictions, accusations and the trail left out, so that I am not offered what the real world already provides.
64. As a player, I want a station code or a back code to mean nothing to anyone who is not in the game, so that reading one with a camera reveals nothing.
65. As a maintainer, I want every player-facing string of the mode in English and French, so that it follows the rest of the game.
66. As a maintainer, I want the mode to send no names, codes or chat to telemetry, so that ADR 0010 still holds.

## Implementation Decisions

- A separate world for the real-life mode, without any geometry (ADR 0013). It knows rooms, stations, players, roles, tasks, meetings, sabotages and score. It does not know positions, sight, doors, vents or lights.
- The world is plugged into the peer-to-peer module through the same host-game interface as the 3D world, so that sessions, replication, saved game, host migration and the network overlay are unchanged. A new host game implements that interface for the real-life world.
- The pure rules that do not depend on space (meeting and vote, scoring, task assignment and difficulty, role drawing, sabotage timing and cooldowns) are shared with the 3D world where they can be, extracted if they are not independent yet.
- The mode is chosen when the game is created and carried by the game, not by the round settings. A real-life game has its own settings: gathering time, discussion time and the sabotages on, within the usual cooldown values.
- Players are humans only, 4 to 12. No bot, no waiting player logic beyond the existing rules.
- The host may be a dedicated host: a device that holds the game and starts it but is not a player. It has no seat, badge, role or task, is not in the roster and not counted in the player limits, and is never the successor. Its screen is neutral (lobby, bound badges, connections, phase, timers) and never carries a role, a task or a fate. When it disappears, host migration makes a successor the host, who then plays.
- Codes carry an opaque identifier only, with a prefix for stations and players. The host holds the table that gives them meaning. A back code is never a rejoin link.
- A scan is a game action sent to the host, resolved by it, answered by the same neutral message whatever the cause of a refusal.
- A new building kind, the survey, lists station codes with a type, a room and a task. It is made on a surveyor's phone, named by the host, sent to the host as it is made and kept in the host's device storage, validated for playability before a round (enough task stations, an emergency button, a meeting point), and copied to the successor with the game state.
- The task catalogue marks each task kind as playable in real life or not. The candelabra is not; the others are offered when they do not need a 3D world. Visual tasks are off.
- The boiler repair needs two distinct codes scanned within the time limit; the communications repair needs one. A sabotage whose repair code is missing from the survey is off.
- Bodies are not objects of the world. A dead player is a player whose back code can be scanned to report them. The poison countdown works as in the 3D game, without any position.
- Roles offered: only those that need neither a position nor a sight. The powers aimed at a player are scans of the target's back code; those aimed at a room are scans of the station code of that room; those without target are buttons.
- A scanner screen in the interface, using the `qr-scanner` library. It opens from a button, closes after one reading and asks the camera permission in the lobby. Any other screen of the mode is plain React in the usual folders, one component per file.
- A survey screen for the host outside any round, a scan button in the lobby and during the round, a meeting screen with the countdown and the vote, and the usual end screen without the sections that do not apply.
- A printable board of station codes and of 12 back-code badges, generated with the library already used for the rejoin link; large, a short payload and a high error correction.
- The telemetry never carries names, codes or chat (ADR 0010); scans send nothing to it either.

## Testing Decisions

- A good test drives the real-life world only through the host-game interface, as the network does: add players, send scans as actions, step time, read each player's snapshot, save and restore. It asserts what a player would observe, never the internal structure.
- This is the single seam. It covers kills, poison, reports, meetings, votes, tasks, sabotages, scores, away and rejoin, and the save and restore that host migration relies on. Rules shared with the 3D world keep the tests they already have.
- The survey validation is tested with the same style as the building playability check: a table of good and bad surveys.
- The scanner screen is not tested apart; the interface only passes the identifier it reads on as an action, and a story shows it.
- Prior art: the tests of the 3D world as a game for the peer-to-peer module, the session tests that run a host and guests in one process, and the rule tests next to the code. The simulation is run if the shared rules of meetings change.

## Out of Scope

- Bots, 3D rendering, positions, sight, doors, vents, lights and any hybrid round mixing 3D and real players.
- Secret passages made of linked vent codes, and the powers that need a position or a sight.
- Proof that a scanner stands near a code, and rotating codes or a minimum delay between scans; photographed codes are an accepted limit.
- Voice chat, chat, quick remarks, alibis, contradictions, accusations, trail and visual tasks.
- Using the phone's camera app to open a code, and any native app.

## Further Notes

- The rules of the mode are written in the real-life rules document; the choice of a separate world is ADR 0013; the new terms (real-life mode, station code, back code, survey, meeting point) are in the glossary. Those documents are committed on the working branch and not yet pushed.
- The player limit of 12 follows the size of the badge board; it is higher than the 10 of the 3D game, so shared rules must not assume 10.
- Back codes are scanned from behind and in motion: keep them large and sparse, at least 8 cm.
