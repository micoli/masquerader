# Real-life mode

A way of playing where the players walk through a real house; the phone scans codes and shows the tasks, the role, the notebook and the votes. Terms are defined in [GLOSSARY.md](../GLOSSARY.md); the rules shared with the 3D game are in [rules.md](rules.md); the choice of a separate world is in [ADR 0013](adr/0013-real-life-mode-as-a-separate-world.md). Only the printable boards exist so far.

## Principles

- The mode is chosen when the game is created, not among the round settings.
- There is no 3D rendering and no position: a player is wherever they really stand. The game only knows rooms and stations.
- The host still holds the only authoritative game, and host migration keeps working.
- Players meet, see and talk to each other for real: no voice chat, no chat, nothing that tells who was where.

## Settings

| Setting | Choices | Default |
| --- | --- | --- |
| Scatter (s) | 15, 30, 60 | 30 |
| Gathering, at most (s) | 60 | 60 |
| Boiler (s) | 60, 90, 120, 180 | 90 |
| Host takeover | yes, no | yes |

The impostors, kill cooldown, tasks per player, discussion, vote, role of the ejected, communications sabotage, poison delay and chances of the roles and lovers are those of [rules.md](rules.md#lobby). The settings about bots, cameras, doors, visual tasks and monsters do not exist here.

## Players

- 4 to 12 humans, no bots. The host plays on their own phone, or is a dedicated host.
- Each player wears a badge from a reusable board of 12 and scans it in the lobby, which binds it to their place. The binding lasts until the game ends, from one round to the next; scanning another free badge in the lobby changes it.
- A human who joins during a round is a waiting player, and binds a badge in the next lobby.

## House rules

A short card shown in the lobby, that nothing in the game enforces:

- Do not run, above all on stairs. Keep the lights on. Agree on the rooms that are out of bounds.
- Keep the badge visible: no coat over it, no standing with the back to a wall to hide it.
- Do not look at someone else's phone, do not photograph the codes.
- When you die, sit down on the spot in silence. As a ghost, turn your badge over and stay silent.

## Dedicated host

- The recommended setup: the host runs on a device that plays no part in the round, such as a plugged-in desktop, so that a phone going to sleep or leaving the wifi no longer stops the game. A host who plays on their phone is warned to keep it awake.
- A dedicated host holds the game, starts the round and changes the settings. It takes no place: no badge, no role, no tasks, not in the roster, not counted in the 4 to 12 players, not a successor.
- Its screen never shows what the players must not see: it shows the lobby, which badges are bound, who is connected, the phase and the timers, but no role, no task and no fate, since people stand around it.
- If it disappears, a successor takes over as in [ADR 0009](adr/0009-host-migration-to-a-replicated-successor.md) and plays from then on. A dedicated host that comes back shows the same neutral screen, without a place, and does not take the game back.

## Codes

- A code only carries an opaque identifier (`mq:s:<id>` for a station, `mq:p:<id>` for a player). Only the host knows what it means; a back code is never a rejoin link.
- Codes are read by a scanner inside the game, opened by a button and closed after one reading.
- Every scan that does nothing shows the same neutral message, after the same delay, whatever the cause. The one exception is a phone without a connection: it says so at once, which tells nothing about the game. A scan is never queued to be sent later.
- Nothing proves that the scanner stands near the code. The game accepts it: a photographed code lets a player do a task or a kill from afar.
- The boards are in [real-life-boards](real-life-boards): 12 badges with a ghost reverse, an emergency button, the boiler and communications repairs and 20 stations. `npm run real-life-boards -- fr` (or `en`) prints them again with the same identifiers, which must not change once boards are printed. Print at 100 %, the badges on both sides, flipped on the long edge.

## What a scan does

The host decides from the state of the target.

| Scanned | By | Effect |
| --- | --- | --- |
| Back code, living player | an impostor whose kill is ready | kill or poison |
| Back code, living player | anyone who armed a power aimed at a player | the power, instead of a kill |
| Back code, dead player not yet announced | a living player | asks to confirm, then a report |
| Station code | a player with a step there | the station window |
| Repair code | a living player, during its sabotage | the repair |
| Emergency button | a living player | a meeting |
| Anything else | anyone | the neutral message |

- A dead player is announced by the meeting that follows their death. Their back code does nothing afterwards.
- The confirmation keeps an impostor from reporting by accident a player who was killed a moment before.
- A power is armed beforehand in the hidden panel, and disarmed by the next scan.

## What the screen gives away

- The main screen is the same for everyone: tasks, crew progress, the scan button. The role, the notebook, the sabotages and the powers are in a hidden panel, open only while a button is held, that every player has.
- An impostor does cover tasks: scanning a station of their own list opens its station window, and they can play it. The step looks done on their phone and never counts in the crew progress.

## Survey

- Before a round a surveyor walks through the house with their phone and scans the station codes one by one, giving each a type, a room and, for a task, the task. The surveyor is a connected phone named by the host, who is the surveyor if they play on a phone; with a dedicated host it is any player's phone. The survey is sent to the host as it is made.
- Types: a task station, the emergency button, boiler repair A and B, communications repair. The meeting point is where the emergency button is and has no code of its own.
- The tasks of every universe are offered, since a house belongs to none.
- A type missing from the survey turns the matching mechanic off: no boiler codes, no boiler sabotage.
- A round is refused without an emergency button, or when the task stations cannot add up to the total of task difficulty asked for. With fewer task stations than players, the game only warns that they will queue.
- The survey is kept on the host's device and used again every evening, whoever surveyed. It is copied to the successor with the game.

## Round

- Lobby: each player binds their badge; anyone can try a station window by scanning its code, with no effect. The camera permission is asked here.
- Start: for 15 s everyone reads their role in the hidden panel and puts their badge on their back, then the scatter runs; the cooldowns start after it, as in [rules.md](rules.md#start-of-a-round-and-after-each-meeting).
- After each meeting the scatter runs again before the cooldowns, since everyone stands in the same place.
- No action is accepted and every countdown is frozen from the call of a meeting to the end of the scatter.
- Pause: any living player or ghost, or the host, can freeze the round at once, and the name of who asked is shown. Only the host resumes it, with a new scatter. A pause during a meeting freezes the meeting, which resumes where it stood.
- End: every phone shows the victory and the roles, and the players gather at the meeting point.

## Away players

- A locked phone may lose its connection, so an away player keeps their place without limit. They can still be killed, poisoned and reported, since their badge is on their back.
- A vote does not wait for them. Their tasks still count in the crew progress.
- Only the host can remove them, which is a desertion and is checked for victory. The host is told so before confirming.
- A phone that dies is replaced through the rejoin link; the badge stays in place.

## Tasks

- Tasks are assigned as in the 3D game, every player receiving the same total of task difficulty, drawn among the stations of the survey.
- A step is done by scanning the station code, then playing its station window on the phone. Several players may use one code.
- Only the 2D station windows are offered; each task kind says whether it can be played in real life. The candelabra, which only exists to be seen, is left out. A delivery is a scan of one code, then another.
- There are no visual tasks: players see each other for real.

## Kills

- An impostor kills by scanning the back code of a living non-impostor, once the kill cooldown is over. When their phone confirms the kill, they touch the victim's shoulder: the phone of the victim makes no sound, which would point at the killer.
- A kill foiled by the Bodyguard gives the killer the neutral message.
- The Poisoner scans in the same way; the victim's phone silently shows a countdown, and they die after the delay set by the host. Nobody is there to touch them, so their phone rings, and vibrates where it can (not on an iPhone). A lover who dies of grief is told in the same way.
- A victim whose phone is locked learns it when they look at it; until then the game refuses all they do.

## Bodies and ghosts

- A victim sits down where they died, badge visible, in silence, until a report, a meeting or the end of the round. They do no task meanwhile.
- They come to the meeting in silence, turn their badge over, and are ghosts from then on: they move freely and do their tasks, which count.

## Special roles

| Role | In real life |
| --- | --- |
| Bodyguard | Picks who to protect from a list, as in the 3D game: a scan would give it away. |
| Fortune teller | Scans a back code. |
| Firefighter | Repairs the boiler alone by scanning both codes. |
| Penitent, Archivist, Jester, Blackmailer, Gambler, Lovers | As in the 3D game. |
| Poisoner | Scans a back code, in place of the kill. |
| Pickpocket | Arms the power, then scans the back code of a crewmate whose station window is open: it closes and they start again. |

The others are greyed in the lobby with their reason:

- Butler, Perfumer, Doorman, Black widow and Prompter need a position or a sight.
- Forger, Illusionist and Sprinter change what is seen in the building.
- The False witness needs the quick remarks.
- The Valet is left for later: bringing an ejected player back in front of everyone needs rules of its own.

## Sabotage

- Only the boiler and the communications, one at a time, with the cooldowns of [rules.md](rules.md#sabotage). A dead impostor can still sabotage.
- The boiler is repaired by two different living players scanning codes A and B before the time runs out, in any order and not necessarily at the same moment. A meeting repairs it.
- The communications hide the task list and the crew progress from the phones until a living player scans the repair code. Tasks can still be done and count.
- The sight, doors, vents and lights are left out.

## Meetings

- The emergency button works once per player and round, 15 s after the scatter, and is locked while the boiler is sabotaged.
- A report or the emergency button shows the meeting point on every phone, with a sound, and a vibration where the phone allows it. Whoever called the meeting also calls out loud, for the locked phones.
- The gathering lasts 60 s at most and ends as soon as every connected living player has said they are there. Then the discussion is spoken, then the vote is cast on the phones.
- Someone absent still votes. Skip, ties and ejection work as in [rules.md](rules.md).

## Score and titles

- Tasks, right votes, reports, murders and sabotages score as in the 3D game. Quick remarks, alibis, contradictions, accusations and the trail do not exist, and neither do the titles that depend on them. Best worker and Best detective stay.
