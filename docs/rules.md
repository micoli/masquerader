# Rules

What the game does, with its numbers. Terms are defined in [GLOSSARY.md](../GLOSSARY.md); the values live in `src/shared/core/config.ts` and `src/shared/core/settings.ts`.

## Players

- A game holds 4 to 16 players, humans or bots. A round cannot start with fewer than 4.
- The host plays too. When the host leaves, the successor takes over if the setting is on, see [Host migration](#host-migration).
- A name has at most 32 characters. Every player has a colour that nobody else has, see [Appearance](#appearance).
- A joining human takes the seat of the last bot when the game is full. A bot never takes a seat from anyone, and a game full of humans turns the newcomer away.

## Appearance

- A player's outfit is a silhouette among 12, a mask among 4, optionally a hat among 5, gloves among 3 and a cape among 3, and two tints among 12: the main one for the shirt, the second one for the trousers and the accessories other than the mask.
- The colour is the only thing that tells players apart: the mask, the ring on the floor, the name and the portrait wear it. Outfits may be alike.
- A player chooses their outfit and a preferred colour on the home screen, in the lobby, or while waiting for the next round. The host grants the colour when nobody wears it, otherwise the player keeps theirs or, on arrival, gets a free one at random. Colours worn by others cannot be picked in the lobby.
- The outfit cannot change during a round. A waiting player who could not get their colour gets it back at the end of the round if it is free.
- The game offers 16 ready-made outfits, one per bot name, and each bot wears its own. A player keeps 5 named outfits on their device. A first visit starts in a ready-made outfit at random.
- The outfit has no effect on the game.

## Lobby

- Only the host starts a round, adds or removes bots, and changes the round settings.
- Anyone can practise: every station of the building can be tried, a player can walk as an impostor to use vents and sabotages, or try a special role, and nothing counts. A boiler that explodes in the lobby is simply repaired.
- Players can vote for another building, see [Building vote](#building-vote). Changing it ends any sabotage being practised.

## Round settings

Only the listed values can be chosen, and only in the lobby.

| Setting | Choices | Default |
| --- | --- | --- |
| Impostors | 1, 2 | 1 |
| Kill cooldown (s) | 10, 20, 30, 45, 60 | 30 |
| Tasks per player | 2, 3, 4, 5, 6 | 4 |
| Discussion (s) | 0, 15, 30, 60 | 15 |
| Vote (s) | 30, 60, 120, 180 | 120 |
| Reveal the role of the ejected | yes, no | yes |
| Collapsible meeting window | yes, no | no |
| Visual tasks | yes, no | no |
| Surveillance | yes, no | no |
| Camera sight range | yes, no | yes |
| Cameras in true colours | yes, no | no |
| Communications sabotage | yes, no | no |
| Doors sabotage | yes, no | no |
| Host takeover | yes, no | no |
| Bot difficulty | naive, shrewd, devious | shrewd |
| Chance of each special role | 0, 25, 50, 75, 100 % | 0 % |
| Chance of the lovers | 0, 25, 50, 75, 100 % | 0 % |
| Dread (horror universe), aggressiveness of the aliens (science fiction) | calm, normal, relentless | normal |

Two impostors need at least 7 players; below that, there is one whatever the setting says.

## Start of a round and after each meeting

- Roles are drawn at random; one player forced as impostor or crewmate for debugging is honoured first. Special roles are then drawn, see [Special roles](#special-roles).
- Everyone starts alive with one use of the emergency button and a task list: distinct tasks drawn from the building, up to the number set.
- Everyone is placed on a ring around the spawn point.
- Cooldowns start again: kills at 10 s (or the kill cooldown if it is shorter), the first sabotage and the first shut doors at 15 s, the emergency button at 15 s.

## Movement and sight

- A player walks at 7 cells per second, with a radius of 0.3. Furniture and walls block movement.
- Crewmates see up to 6 cells, impostors up to 8. While the lights are out, crewmates see up to 2.5 cells and impostors are not affected.
- Walls and [shut doors](#sabotage) block sight, furniture does not. A wall itself can be seen.
- A player only receives what they can see: other players, bodies. Ghosts see everything. In the lobby and at the end of a round everyone sees everyone.

## Kill, report, emergency

- An impostor kills the nearest living crewmate within 1.3 cells and in sight, once their cooldown is over. The killer takes the victim's place and leaves a body. Impostors cannot kill impostors.
- A living player within 2.5 cells and in sight of a body can report it. Reporting calls a meeting.
- A living player within 1.5 cells of the spawn point can ring the emergency button, once per player and round, 15 s after the start or the end of a meeting. It is locked while the boiler is sabotaged.

## Tasks

- A task has one or more steps, each at its own station, to be done in order. A crewmate does a step from within 1.5 cells of its station.
- Ghosts keep doing their tasks, and those count.
- Impostors are given tasks like everyone, but cannot complete them.
- Progress is the share of steps done by crewmates who are present in the round.

## Visual tasks

- Lighting the candelabra, playing the piano and pouring the champagne are visual tasks, drawn like any other task.
- While a crewmate has the station window of one open, those who see them watch them work and see the station come alive: flames, notes or a popping cork. It stops as soon as the window closes, whether or not the step was done.
- Impostors cannot open the window, so whoever is seen working is a crewmate.
- Walls, shut doors and the lights sabotage hide it like anything else. A ghost's work is only seen by ghosts.
- While the communications are jammed, nobody shows anything: the task can be done, but proves nothing.
- In the lobby, practising a visual task shows it too.
- When the setting is off, nothing shows and the candelabra is not handed out.

## Surveillance

- A screen of the building shows its cameras, one at a time, with previous and next buttons (or the left and right keys). Living players and ghosts can watch; lost players cannot.
- Each camera sweeps from side to side and shows the players, bodies and monsters in front of it, as far as a crewmate sees; walls and shut doors block it. Ghosts and players hidden in vents are never filmed.
- The picture is tinted after the universe (black and white in a historical building, green in the horror one) unless the host asks for true colours.
- The communications sabotage turns the picture to static. The lights sabotage, a darkened room and the Terror shorten how far a camera sees, the same for every watcher. With the camera sight range setting off, a camera sees as far as walls and shut doors let it, dark or not. Its picture then stays lit everywhere walls and doors let it reach, instead of following its sweep. Mimics and the madness creature fool the camera too.
- A light is on on each camera someone is watching, without telling who watches.
- Screens only work when the host turns surveillance on; in the lobby they always work.

## Station window

- A task step or the repair of the lights or the communications is done in a station window, in the lobby as in a round.
- The window covers about 70 % of the screen at its centre, hiding the player and their surroundings; a band of the building stays visible all around it, with no dimming.
- The task list, the current room, the sabotage alert and the menu stay visible; the action buttons are hidden.
- The window closes with the cross at its top left, the Escape key, or the first movement: a key already held when it opened is ignored until released. The touch pad stays usable and moves the player as it closes the window.
- A meeting or the player's death closes it; a sabotage does not.
- Closing it loses the attempt in progress; steps already done are kept.
- Nothing shows other players that someone has a window open, except for a [visual task](#visual-tasks).

## Sabotage

- Only impostors sabotage, once the cooldown is over. A dead impostor can still do it. Only one of the lights, the boiler and the communications can be sabotaged at a time.
- After a repair, the next sabotage waits 30 s.
- **Lights**: crewmates' sight shortens until a living player switches them on at the panel (within 1.5 cells).
- **Boiler**: the impostors win after 45 s unless two different players are at its two stations (within 1.5 cells) at the same time.
- **Communications**, when the setting is on: nobody sees their task list, the task markers or the crew progress, and [visual tasks](#visual-tasks) stop showing, until a living player tunes the wireless set (within 1.5 cells): they bring the needle onto the signal, which then drifts, and stay on it for 3 s in all. If all that progress drains away, the signal is lost and they start again. Tasks can still be done and count.
- A meeting stops a boiler sabotage and repairs it. The lights stay out and the communications stay jammed.
- **Doors**, when the setting is on: the impostor picks a room, whose doors, one at each entrance, shut for 10 s. Living players cannot pass or see through them, impostors included; ghosts, vents and voices go through. Whoever stands in an entrance is pushed into the room; whoever only brushes it stays on their side.
- Doors do not count as the one sabotage at a time: they can be shut during any other. They have their own cooldown, shared by the impostors: 30 s after they reopen. A meeting opens them.

## Special roles

Every role is off by default: a round with none plays as before. A power is used once a round, once between two meetings (counted from the start of the round or the end of a meeting), or after a cooldown like the kill.

### Drawing

- In the lobby, the host gives each role a chance of 0, 25, 50, 75 or 100 %, and the lovers too.
- Teams are drawn first. Then each active role, in random order, is rolled against its chance; when it passes, it replaces a plain player of its team drawn at random. A neutral replaces a crewmate, and only from 6 players.
- A role is drawn at most once a round, and a player gets at most one. At least 2 plain crewmates stay, and the Valet is only drawn with 2 impostors. A player whose team was forced for debugging never becomes a neutral.
- The lovers are drawn last, from 6 players, among all players, special roles included.
- Each player only receives their own role. Impostors see who their allies are, not their roles.

### Telling the player

- A card opens at the start of the round, with the role's icon, goal, power, use and limit; the role banner opens it again.
- The power button sits next to use and report, with a key that can be rebound (E by default). It stays greyed during the cooldown, or until the end of the meeting, and lights up when a target is in range. It picks its target as the nearest player in sight within 3 cells, from a list of players, from a list of rooms, or needs none. No power is used in a vent, by a ghost or during a meeting, except the False witness's.
- Results are private and kept in a notebook, readable during meetings.
- In the lobby, each role card can be tried: trying a role folds the lobby panel away, and the power works at once against the other players and bots, then with a 5 s cooldown; nothing counts. The tried role is forgotten when a round starts. Neutrals and the lovers only show their card.
- The end screen shows each player's role, a heart for the lovers and a star for each winner.

### Crewmates

| Role | Power | Use | Limit |
| --- | --- | --- | --- |
| Butler | Reads the guest register from anywhere, with names: who was in each room 10 s ago. | Once between two meetings | No roles; already 10 s old. |
| Bodyguard | Picks one player to protect: a kill or a poison on them fails and the bodyguard is warned. The protection ends at the next meeting. | Once between two meetings | Never themselves. |
| Perfumer | Scents a player: for 30 s, a trail shows to the perfumer alone where they walk. | Cooldown 30 s | One player at a time. |
| Doorman | Logs who enters and leaves a chosen room, with the time. | Once a round | Vents escape the log. |
| Fortune teller | Draws a card on a nearby player: learns whether they are on the same team as another living player picked at random. Every neutral stands alone. | Once between two meetings | Relative answer only. |
| Firefighter | Repairs the boiler alone by standing still for 8 s at one of its stations. | At each boiler sabotage | Stands still while doing it. |
| Penitent | When ejected, the impostor who voted for them first is revealed; when none did, everyone is told so. | Passive | Only pays off once dead. |
| Archivist | Sees each vote as it is cast, while the others wait for the vote to close. | Passive, in each meeting | |

### Impostors

| Role | Power | Use | Limit |
| --- | --- | --- | --- |
| Poisoner | In place of the kill: the victim dies 5, 10, 15 or 20 s later (host setting, 20 by default), wherever they are, and the body appears there. The countdown only runs during a round, not during a meeting. | Kill cooldown | The victim can still talk and vote meanwhile. |
| Pickpocket | Steals the task step a nearby crewmate is doing: their window closes and they must start again. | Cooldown 30 s | Can be seen doing it; steps already done stay done. |
| Forger | Takes the colour and outfit of a nearby non-impostor for 15 s. The roster, meetings and bodies stay true. It ends on entering a vent, on killing and at a meeting. | Cooldown 45 s | Two copies walk around; the real one may have an alibi. |
| Black widow | The nearest witness of a kill is muted during the next meeting, in voice and chat, and can only vote. Everyone sees who is muted. | Passive, at each kill | The silence is itself a clue. |
| Prompter | Turns the lights off in one room for 20 s: guests inside see up to 2.5 cells. No other sabotage meanwhile; the sabotage cooldown starts when it ends. | Sabotage cooldown | Shorter than the lights sabotage. |
| Illusionist | Leaves a fake body that vanishes when reported, calling a meeting with no victim. | Once a round | Looks like the body of a living guest. |
| False witness | In a meeting, posts a suspicion in another player's name, against any living player. | Once a round | The player sees it and can deny it. |
| Valet | Cannot kill; brings an ejected impostor back to life at the spawn point. | Once a round | Useless until an impostor is ejected. |
| Sprinter | Walks 10, 15, 20 or 25 % faster than everyone else while alive (host setting, 20 by default). | Passive | An attentive player can notice the pace. |

### Neutrals

A neutral plays as a crewmate (tasks, sight, can be killed) but has their own goal.

- Living neutrals do not count towards parity: the impostors win when they are at least as many as the living crewmates, neutrals aside.
- A neutral who reaches their goal wins, and the round goes on; at the end, the winning team is shown with them. A neutral who dies before reaching it does not win. The Jester is the exception: their ejection ends the round, and only they win.

| Role | Goal |
| --- | --- |
| Jester | Wins when ejected. |
| Blackmailer | Wins when the player secretly picked at the start, of any team, is ejected. |
| Gambler | Bets before each vote, once, on who is ejected, or on nobody; wins after three right bets. |

### Lovers

Lovers are a link drawn on top of the roles, not a role: two players of any team, each keeping their role and team. When one dies (kill, poison, ejection), so does the other, whose fate is "died of grief"; a body is left unless the death came from a vote. Besides their team's victory, they win if both are alive at the end.

## Cosmic horror

Every building of the horror universe brings monsters and the Terror to its rounds ([ADR 0015](adr/0015-horror-universe-sets-the-rules.md)). The tutorial, the practice and the real-life mode have none. The building lists the spawn points, the tentacles and three elder signs, each in a different room; the host only sets Dread, which scales the speed of the Terror and the number of monsters.

### Terror

- A gauge from 0 to 100 that everyone sees. The communications sabotage hides it like the crew progress. It stands still during a meeting.
- It rises with time alone: it fills in 25 min when calm, 15 min when normal, 10 min when relentless. It also rises with what the monsters do: +0.1/s per infected player, +2 per player seized by a tentacle, +0.05/s per player inside a madness creature's aura, +3 each time a mimic appears, +5 for a false body that is reported. Deaths and ejections do not move it.
- It falls by 10 each time a player uses an elder sign, and by 5 more when that cures an infection.
- At 33, whispers and flickering lights (mood only). At 66, tentacles wake up, everyone's sight shortens by 15 % and prowlers go 20 % faster. At 90, doors shut at random for 10 s at a time. At 100, the awakening.

### Elder signs

A station usable by any living player, impostors included, by tracing the sign for about 3 s. Each sign recharges for 60 s. Using one takes 10 off the Terror and cures the user of an infection at stage 1 or 2, who is then immune for 60 s. It scores 2 points, 3 more when it cures. Ghosts cannot use them.

### Infection

- Only a prowler infects: within 1 cell for 1.5 s, a player is infected, crewmate or impostor alike. A sick player never infects another. A shut door stops a prowler; a bodyguard's protection blocks the infection.
- Stage 1 (carrier) lasts 60 s and shows nothing. Stage 2 (symptoms) lasts 90 s: the others see a glow on the player, who sees poorly without knowing why. Stage 3 (lost) is permanent for the round and cannot be cured: the player no longer does tasks, votes or speaks. A lost crewmate's remaining task steps leave the crew progress; a lost impostor can still kill, vent and sabotage. The stages stand still during a meeting.
- The fortune teller also learns whether the player they draw is infected at stage 1 or 2.

### Monsters

Monsters are neither killed nor ejected and have no colour, vote or place in the roster. Ghosts are neither infected nor seized, and always see the monsters.

- **Prowler**: goes at 70 % of a player's speed. It is placed at the spawn point farthest from the players at the start, and again after each meeting.
- **Madness creature**: slow, with an aura of about 4 cells in which sight shortens, names and colours blur, and a single player may see a false body. Reporting it calls no meeting.
- **Tentacle**: fixed in a room, asleep while the Terror is below 66 and the lights are on. Awake, it seizes whoever comes within its reach for up to 10 s; another player within 1 cell frees them in 2 s. It never kills. Tasks of its room give more points.
- **Mimic**: appears out of everyone's sight with the look of a living player who is not in the room, pretends to work, and vanishes as soon as someone gets close or sees the real player at the same time. It is never there during a meeting.

Bots flee a prowler within 3 cells, go to an elder sign when they show symptoms, and the crewmate closest to a ready sign goes to it while the Terror is 66 or more. They suspect a player they see glowing (quick remark "looks sick") and are fooled by a mimic: the mimic enters their sighting log as the player it imitates.

### Score and titles

Awakening gives no victory bonus. The **Seal keeper** title goes to the players who used the most elder signs, at least two.

## Aliens

Every building of the science-fiction universe brings two aliens ([ADR 0018](adr/0018-science-fiction-brings-aliens.md)). The tutorial, the practice and the real-life mode have none. The building lists their spawn points and two ultrasonic beacons. The host sets their aggressiveness: calm (the lurker alone), normal (both), relentless (both, 20 % faster). Aliens are [monsters](#monsters): neither killed nor ejected, and they never kill.

- **Lurker**: goes at 75 % of a player's speed. It senses only players who are moving, within 8 cells and in sight. Within 1 cell it cocoons its prey, then retreats into the ducts; it does so too after 20 s without prey. It comes out of a random vent, whose grate rattles for 2 s first.
- **Cocoon**: the player cannot move for 15 s; another player within 1 cell frees them in 3 s. A freed player cannot be caught again for 5 s. A meeting opens every cocoon.
- **Melter**: goes at 40 % of a player's speed. Next to a shut door for 3 s, it melts it open until the next meeting. It leaves resin every cell walked, which lasts 30 s and slows the living by 30 %. Every 40 s it heads to the nearest station of a task left to do, or of a sabotage that is not running, and corrodes it for 30 s: no task or repair there.
- **Ultrasonic beacon**: a living player within 1.5 cells sends the lurker into the ducts for 10 s and drives the melter to its spawn point farthest from them, stunned for 5 s. Each beacon recharges in 60 s.

Bots stand still when they see the lurker, free a cocooned player they see, fire a beacon when an alien is near and skip corroded stations.
## Vents

- An impostor within 1.2 cells of a vent can enter it, and leave it again. Inside, they are invisible and cannot move, kill or report.
- From a vent, they can crawl to the other vents of the same passage.

## Meetings

- A meeting starts with a discussion (skipped when set to 0 s), then a vote, then 6 s of result. It ends early when every living, connected player has voted.
- Living players chat, up to 200 characters a message, and the last 50 messages are kept. Ghosts read them too.
- Living players can also post quick remarks: suspecting a player, having seen them near the body, an accusation (having seen them kill or use a vent, once per meeting), an alibi (the room or corridor where they were when the meeting was called, possibly with a companion, once per meeting), or a contradiction (another player's alibi is false: they were seen elsewhere). An alibi can be a lie.
- Votes are secret until the vote closes. A vote cannot be changed. A vote can target a living player or skip.
- The most voted target is ejected. A tie, or a skip in the lead, ejects nobody. The ejected player becomes a ghost, and their role is shown when it is set to be revealed. A special role is never shown.
- A meeting removes all the bodies.

## Ghosts

- Ghosts and waiting players share one chat for the whole round, open between meetings as during them: up to 200 characters a message, the last 50 kept apart from those of the living. The living never receive it. A new ghost reads the earlier messages, and a meeting shows the thread mixed with what the living say.
- A ghost can follow a living player, bots and players hidden in a secret passage included: the view and the ears go to that player, not the ghost itself. Two rebindable keys (Q and T by default) or buttons go to the previous or next one. Moving or a meeting stops it. When the followed player dies or leaves, the view stays there for 3 s, then returns. Nobody is told they are followed, and waiting players cannot follow.
- A ghost can predict the next victim and the next ejected player, or that nobody will be ejected. The other ghosts and the waiting players see it at once, the living never do. Bots and waiting players do not predict.
  - The victim can be changed at any time, and counts when named at least 10 s before the murder, poison included. A lover dying of heartbreak is no murder.
  - The ejected can be changed until voting opens, or until the meeting starts when there is no discussion. A tie or a skip in the lead makes "nobody" right.
  - A prediction goes away once resolved, right or wrong, or when the player it names dies otherwise or leaves. One still open at the end of the round is ignored.
  - The score does not change. The end screen shows how many predictions were right, and the **Oracle** title goes to the players who made the most, at least two.

## Voice

- Voice chat is off until a human turns it on in the menu; the choice is remembered on their device. Only the players who turned it on hear and are heard.
- Each human picks in the menu between open mic, where the microphone is turned on or off and starts off, and push to talk, where they are only heard while holding the key or the button. The choice is remembered on their device. Bots do not speak.
- In the lobby and after a round, everyone hears everyone.
- During a round, the living hear each other within 7 cells, at full volume within 2 cells and fading beyond; walls stop voices. An impostor inside a vent is not heard by the living.
- In a meeting, every living player is heard by everyone.
- Ghosts and waiting players hear each other everywhere. They hear the living within 7 cells, or within 7 cells of the player they follow, during the round, through walls, and all of them in a meeting. The living never hear them.
- A disconnected player neither speaks nor hears.

## Victory

The round is checked after every kill, ejection, task step and departure.

- The crewmates win when every task is done, or when no impostor is left alive, ejected or gone.
- The impostors win when they are at least as many as the living crewmates, neutrals not counted, or when a boiler sabotage is not repaired.
- The jester wins alone when ejected, ending the round.
- The awakening ends the round when the [Terror](#cosmic-horror) reaches 100: nobody wins.
- At the end everyone sees the victory cause, the length of the round, the final crew progress, and each player of the round, even one who left: role, fate (survived, killed and by whom, ejected, left), survival time, distance walked and meetings called; for crewmates the task steps done, the votes against an impostor and the lies of an impostor exposed by a contradiction, for impostors the kills, sabotages, vent entries, false alibis and votes. Nothing of it is sent before the end.
- The host takes everyone back to the lobby; the others wait for them. Anyone can propose another building meanwhile.

## Tutorial

- A solo round against bots, played on the player's own device with no other player, no game code and no network. Nothing in it counts, and it never writes a saved game: reloading the page returns to the home screen.
- Two lessons, each in the Manor with 4 players (the player and 3 bots), 1 impostor, 3 tasks each, a short kill cooldown, no special role and neither the doors nor the communications sabotage.
- The player is never blocked: they walk where they please, and the panel shows the current instruction with a marker on its goal. The bots follow their usual behaviour; the lesson only places them and triggers the kill and the sabotage at the right step.
- **Crew lesson**: walk, do a task, see the crew progress rise, repair the lights sabotaged by the impostor bot, find and report a body (a bot killed by the lesson, never the player), talk with quick remarks, vote. It ends with the result of the vote, whatever it is.
- **Impostor lesson**: use a vent, sabotage the lights, kill a bot, make a cover walk, then a last meeting where the bots only skip, to show the alibi and the quick remarks without any risk. Bots never call the emergency button during a lesson.
- The panel names the key the player actually bound, or the touch button on a phone. A lesson can be left at any time; finished lessons are kept on the device, and each is offered again from the home screen and the help.
- The home screen has a tutorial section with both lessons. It never imposes the tutorial. "Do not show again", on the home screen or in the window ending a lesson, hides the whole section on this device; a small link then brings it back.
- Once both lessons are done, confetti falls and a window explains what to do on the home screen (create a game, join one, get ready); its only button goes back to the home screen.

## Joining and leaving

- A human who joins during a round is a waiting player: they cannot act, and take part in the next round.
- A player who loses the connection is away: their place stays and they can take it back within 60 s, from the same browser or any device through their rejoin link. After that they are removed, and victory is checked again; coming back later, they are a waiting player under the same name.
- Every player can show their rejoin link and QR code in the game; whoever has it takes their place.
- A waiting player or a player in the lobby who leaves is removed at once.

## Host migration

- Off by default, switched on by the host in the lobby settings. Without it there is no successor, nothing is replicated, and the game ends for everyone when the host leaves. The lobby warns that it may cause lag, since the host sends the whole game to the successor every 10 s and after every event.
- The successor is a human: a ghost if any, otherwise the living player who joined first, otherwise a waiting player. It is marked in the roster and changes as players die or join.
- The successor knows the whole game, roles included, from at most 10 s ago and as of the last kill, report, vote, ejection, task step, sabotage or phase change.
- When the host is unreachable, the game freezes, timers included, and everyone sees it. After 10 s the successor becomes the host and the game resumes from what it knew; the former host is away.
- A former host who comes back joins as a guest.
- If the successor leaves along with the host, or no human is left to be one, the game ends for everyone.

## Building vote

- Any human can propose another building in the lobby or after a round, one proposal at a time. Bots cannot propose or vote.
- The proposer votes yes. Humans have 15 s to vote, and the vote ends early once every human has voted.
- The building changes if at least half of the votes cast are yes. A vote nobody answered is rejected.

## Bots

- A crewmate bot that sees a player doing a visual task never suspects them again for the round, whatever is said.
- A bot only knows what it saw: it reports bodies it sees, rings the bell when it has proof, remembers the rooms where it saw each player since the last meeting, and speaks in quick remarks only.
- In a meeting a bot says three things at most, a few seconds apart: its accusation if it has one, its alibi, then its answers to what was said. It votes once it has spoken: for the player it suspects most if that suspicion is strong enough and not shared with another, otherwise it skips.
- A crewmate bot tells the truth, naming who was with it. It contradicts an alibi belied by where it saw the speaker when the meeting was called, unless both places are linked by a corridor, and suspects back whoever accuses it. Two players naming each other at the same place cover each other, and a bot never blames its own companion without proof.
- An impostor bot gives the true alibi when a crewmate saw it, otherwise a room where it saw nobody, then blames a crewmate already suspected or seen near the body. An impostor bot never gives another impostor away.
- Crewmate bots do their tasks and repair sabotages; facing a shut door, they take another way or wait. Impostor bots hunt isolated crewmates, sabotage, shut the room where a crewmate stands, vent and flee.
- Between two tasks a crewmate bot wanders through one to three rooms for 5 to 15 s, then resumes its tasks. A naive bot picks its rooms at random, a shrewd one the room it saw longest ago, a devious one does the same while avoiding the rooms it just left and keeping to those near its task stations. Task duration and speed are the same at every difficulty.
- An impostor bot stalks: it does not rush its prey. A shrewd one keeps its distance until the prey is alone and waits 2 to 6 s once its kill is ready; a devious one also holds back for a few seconds after a crewmate saw it. A naive one strikes at the first chance.
- After a kill, a shrewd or devious impostor bot goes on a cover walk: it heads for the room where it last saw the most crewmates, out of reach of the body, for 10 to 20 s, unless its kill is ready again. Priority: flee, stalk, cover walk, wander, fake tasks.
- A bot keeps a sighting log of the last minutes (naive 30 s, shrewd 90 s, devious 180 s) that survives meetings and serves to weigh suspicion and to check an alibi against an earlier moment. It never becomes a spoken remark. After a host migration or a resume the bots start again with an empty log and no suspicion.
- A bot can hold any special role. Its powers follow its difficulty (see the table below); the Poisoner poisons in place of the kill and the Firefighter holds the boiler at any level, as passive roles need no choice.
- A bot uses its power like this:
  - Fortune teller and Valet: as soon as it can. Butler: a few seconds after it can. Bodyguard: on the nearest player in sight. Doorman: on a random room. Perfumer: on the nearest player in sight.
  - Pickpocket: never under the eyes of a crewmate. Forger: only shortly before it can kill. Prompter: in the room it stands in, when a crewmate is in sight and the kill is near. Illusionist: now and then, out of sight.
  - False witness: after its first remark, in the name of a crewmate other than the player it blames. Gambler: bets on the player it votes for.
- A bot weighs its notebook when a body is reported: whoever the Butler's register or the Doorman's log put in the room of the body, whoever the Bodyguard saw nearest to a foiled kill, and the player the Perfumer scented when their trail passed the body, count as seen near the body.
- Bot difficulty changes how bots think, never how fast they work:

| | Naive | Shrewd | Devious |
| --- | --- | --- | --- |
| Memory of a sighting near a body | 8 s | 15 s | 25 s |
| Reaction in a meeting | up to 12 s | up to 8 s | up to 6 s |
| Claims heeded | all, unchecked | all | all, but neither a suspected speaker nor two players blaming each other, unless the claim names a place |
| Alibis checked, caught lies kept for later meetings | no | yes | yes |
| Impostor alibi | any room | unseen room | unseen room, naming its accomplice |
| Impostor blame | one time in two | always | a false accusation when nobody can vouch for the crewmate |
| Impostor reporting its own kill | never | never | three times in ten |
| Special powers | none | the Fortune teller, Bodyguard, Butler, Gambler and Valet | all |
