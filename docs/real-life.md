# Real-life mode

A way of playing where the players walk through a real house; the phone scans codes and shows the tasks, the role, the notebook and the votes. Terms are defined in [GLOSSARY.md](../GLOSSARY.md); the rules shared with the 3D game are in [rules.md](rules.md); the choice of a separate world is in [ADR 0013](adr/0013-real-life-mode-as-a-separate-world.md). Nothing here is built yet.

## Principles

- The mode is chosen when the game is created, not among the round settings.
- There is no 3D rendering and no position: a player is wherever they really stand. The game only knows rooms and stations.
- The host still holds the only authoritative game, and host migration keeps working.
- Players meet, see and talk to each other for real: no voice chat, no chat, nothing that tells who was where.

## Players

- 4 to 12 humans, no bots. The host plays on their own phone, or is a dedicated host.
- Each player wears a back code, a numbered badge from a reusable board of 12, and scans their own badge in the lobby to bind it to their place, their colour and their role for this game. The binding is forgotten afterwards.

## Dedicated host

- The host may run on a device that plays no part in the round, such as a plugged-in desktop, so that a phone going to sleep or leaving the wifi no longer stops the game.
- A dedicated host holds the game, starts the round and changes the settings. It takes no place: no badge, no role, no tasks, not in the roster, not counted in the 4 to 12 players, not a successor.
- Its screen never shows what the players must not see: it shows the lobby, which badges are bound, who is connected, the phase and the timers, but no role, no task and no fate, since people stand around it.
- If it disappears, a successor takes over as in [ADR 0009](adr/0009-host-migration-to-a-replicated-successor.md) and plays from then on.

## Codes

- A code only carries an opaque identifier (`mq:s:<id>` for a station, `mq:p:<id>` for a player). Only the host knows what it means; a back code is never a rejoin link.
- Codes are read by a scanner inside the game, opened by a button and closed after one reading. Every scan failure shows the same neutral message, so a failure never tells why.
- Nothing proves that the scanner stands near the code. The game accepts it: a photographed code lets a player do a task or a kill from afar. Rotating codes or a minimum delay between scans may come later.
- Codes are printed large and rigid (at least 8 cm for a back code), with a short payload and a high error correction.

## Survey

- Before a round a surveyor walks through the house with their phone and scans the station codes of the board one by one, giving each a type, a room and, for a task, the task. The surveyor is a connected phone named by the host, who is the surveyor if they play on a phone; with a dedicated host it is any player's phone. The survey is sent to the host as it is made.
- Types: a task station, the emergency button, boiler repair A and B, communications repair, the meeting point.
- A type missing from the survey turns the matching mechanic off: no boiler codes, no boiler sabotage.
- To play, the survey needs enough task stations for the players, an emergency button and a meeting point.
- The survey is kept on the host's device as a building of its own and used again every evening, whoever surveyed. It is copied to the successor when a round starts.

## Round

- Lobby: each player scans their badge; anyone can try a station window by scanning its code, with no effect.
- Start: the roles show on the phones, everyone pins their badge on their back, then a 30 s countdown; the cooldowns start as in [rules.md](rules.md).
- A phone that dies is replaced through the rejoin link, the badge stays pinned. A place left away is handled as in the 3D game.
- End: every phone shows the victory and the roles, and the players gather at the meeting point.

## Tasks

- Tasks are assigned as in the 3D game, every crewmate receiving the same total of task difficulty, drawn among the stations of the survey.
- A step is done by scanning the station code, then playing its station window on the phone. Several players may use one code.
- Only the 2D station windows are offered; each task kind says whether it can be played in real life. The candelabra, which only exists to be seen, is left out. A delivery is a scan of one code, then another.
- There are no visual tasks: players see each other for real.

## Kills and powers

- An impostor kills by scanning the back code of a living non-impostor, once the kill cooldown is over. The victim's phone says they are dead at once.
- The Poisoner scans in the same way; the victim dies after the delay set by the host, as in the 3D game.
- Every player has the scan button and gets the same message when it does nothing, impostor or not.
- A power aimed at a player is a scan of their back code. Only the powers that need neither a position nor a sight are kept: Bodyguard, Poisoner, Fortune teller, Jester, Lovers and the like. The others are greyed in the lobby.

## Bodies and ghosts

- A victim stays where they died, with their back code visible, until a report or the end of the round. For the poison, they stop on the spot when the countdown ends.
- A report is a scan of a dead player's back code, or the emergency button code.
- Ghosts move freely, do their tasks and keep silent in meetings. Nothing enforces it.

## Sabotage

- Only the boiler and the communications. The boiler is repaired by two players scanning codes A and B in time. The communications hide the task list and the crew progress from the phones until someone scans the repair code.
- The sight, doors, vents and lights are left out.

## Meetings

- A report or the emergency button makes every phone vibrate and name the meeting point. The gathering lasts 60 s, then the discussion is spoken, then the vote is cast on the phones.
- Nobody checks who has arrived; someone absent still votes.
- Skip and ejection work as in [rules.md](rules.md).

## Score and titles

- Tasks, right votes, murders and sabotages score as in the 3D game. Quick remarks, alibis, contradictions, accusations and the trail do not exist, and neither do the titles that depend on them. Best worker and Best detective stay.
