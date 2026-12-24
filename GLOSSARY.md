# Masquerader

Multiplayer social deduction game: hidden impostors kill the crew while the crew completes tasks and votes out suspects.

## Language

### People

**Player**:
A participant in a game, human or bot.

**Bot**:
A player driven by the game itself.
_Avoid_: AI, NPC

**Host**:
The player whose machine runs the game that all others join.
_Avoid_: Server

**Dedicated host**:
A host that takes no part in the round and runs on a fixed device, such as a plugged-in desktop, so that a sleeping phone or a weak connection no longer stops the game. Only in the real-life mode.
_Avoid_: Server, game master

**Successor**:
The human player chosen to become the host if the host disappears, preferably a ghost.
_Avoid_: Backup host, heir

**Host migration**:
The successor taking over as host, resuming the round where it stood.
_Avoid_: Failover

**Saved game**:
The copy of the last game that the host keeps on its own device, from which it can pick the game back up.
_Avoid_: Backup, save file

**Resume**:
The host picking its saved game back up after nobody could take over, every other human getting their place back as away.
_Avoid_: Restore, reload

**Send rate**:
How often the host updates one player, lowered for a player whose connection is slow.
_Avoid_: Tick rate, quality

**Away**:
A player whose connection is lost and whose place is kept for a while.
_Avoid_: Disconnected, AFK

**Rejoin link**:
A personal link or QR code that lets a player take their place back from any device; sharing it gives the place away.
_Avoid_: Token, session link

**Crewmate**:
A player on the crew side, who wins by finishing tasks or ejecting every impostor.
_Avoid_: Innocent

**Impostor**:
A hidden player who wins by killing or sabotaging the crew.
_Avoid_: Traitor, killer

**Ghost**:
A dead or ejected player, who no longer votes and can only talk to other ghosts and to waiting players.
_Avoid_: Spectator

**Prediction**:
A ghost's guess at the next victim or the next ejected player, seen only by the ghosts until the end of the round.
_Avoid_: Bet (the Gambler's power), wager

**Follow**:
A ghost's view centred on a living player instead of on themselves, their own place in the building unchanged.
_Avoid_: Spectate, possess, stalk

**Special role**:
A role drawn on top of a player's team, giving a power or a goal of its own: a plain crewmate or impostor becomes, for instance, a Fortune teller or a Poisoner. Off unless the host gives it a chance.
_Avoid_: Class, job, perk

**Power**:
What a special role can do, used once a round, once between two meetings or after a cooldown; some are passive.
_Avoid_: Ability, skill, spell

**Neutral**:
A special role that plays as a crewmate with a goal of its own and is left out of the count for parity.
_Avoid_: Third party, solo role

**Lovers**:
Two players of any team bound together: when one dies, so does the other. A link on top of their roles, not a role.
_Avoid_: Couple, pair

**Notebook**:
The private list of the results of a player's power, readable during meetings.
_Avoid_: Journal, log

**Roster**:
The list of the players of a game, humans first then bots, each alphabetically.
_Avoid_: Scoreboard

### Appearance

**Colour**:
The colour that tells a player apart, worn by no one else in the game and always shown on their mask.
_Avoid_: Team colour

**Silhouette**:
The body a player chooses among the game's figures; several players may share one.
_Avoid_: Skin, character, model

**Accessory**:
A worn item chosen by a player: a mask, a hat, gloves or a cape. Only the mask is compulsory.
_Avoid_: Item, cosmetic

**Mask**:
The compulsory accessory covering the face, whose shape the player chooses among those of the universe and whose colour is always theirs.

**Tint**:
One of the fixed shades a player picks for their clothes, a main one and a second one worn by the accessories.
_Avoid_: Clothing colour, dye

**Outfit**:
A player's whole look: silhouette, accessories and tints. A player has one per universe, and the one of the building's universe is worn. It cannot change during a round.
_Avoid_: Skin, costume, loadout

**Ready-made outfit**:
An outfit offered by the game, named after a commedia dell'arte figure in the historical universe and after its own set of names in the others; each bot wears the one of its name in the building's universe.
_Avoid_: Preset, template

**Portrait**:
A still head-and-shoulders picture of a player's outfit, ringed with their colour, shown on meeting cards and at the end of a round.
_Avoid_: Avatar, thumbnail

**Saved outfit**:
An outfit a player keeps in one of their slots, for a universe, on their own device to wear again.
_Avoid_: Preset, favourite

### Setting

**Building**:
A place made of rooms and corridors where rounds take place, chosen by the players.
_Avoid_: Map, level

**Manor**:
The default building, hosting a masked ball.
_Avoid_: Ship

**Abbey**:
The second building, whose rooms fit a monastic setting.

**Universe**:
The world a building belongs to (historical, science fiction or horror), which sets its walls, floors, props and lighting. The horror universe also brings its monsters and its Terror to every round played there, and the science-fiction universe its aliens; the historical one never changes the rules of a round. Each kind of task belongs to some universes only (the robot to science fiction, not to the historical one), and a building only holds tasks of its own universe.
_Avoid_: Theme, genre, world

**Station**:
The smaller science-fiction building, a space station.

**Space city**:
The larger science-fiction building, a city in orbit: districts along a ring boulevard around a central plaza.

**Sunken crypt**:
The smaller horror building, the flooded crypt of a cosmic cult.

**Sunken temple**:
The larger horror building, the flooded temple of the same cult: slanted rooms and corridors around a central rotunda.

**Monster**:
An entity run by the game that is not a player: no colour, no vote, no place in the roster, and it can be neither killed nor ejected. Only in the horror and science-fiction universes.
_Avoid_: Bot, NPC, creature

**Prowler**:
A monster that wanders the building and infects the players it touches, impostors as well as crewmates.
_Avoid_: Zombie, stalker

**Infection**:
What a prowler leaves on a player, which worsens in stages (carrier, then symptoms, then lost) unless it is cured.
_Avoid_: Curse, disease

**Lost**:
The last stage of an infection: the player can no longer do tasks, vote or speak for the rest of the round, but stays alive on their team. A lost impostor can still kill, vent and sabotage.
_Avoid_: Zombified, turned

**Madness creature**:
A slow monster whose aura shortens sight, scrambles names and colours, and shows a false body to a single player.
_Avoid_: Ghost, spirit

**Tentacle**:
A monster fixed in a room that, once awake, seizes whoever comes close until another player frees them. It never kills.
_Avoid_: Trap, kraken

**Mimic**:
A monster that takes the look of a living player out of everyone's sight, walks and pretends to work for a while, then vanishes. It never appears in a meeting.
_Avoid_: Clone, doppelganger

**Dread**:
The round setting of the horror universe (calm, normal or relentless) that sets how fast Terror rises and how many monsters a round has. Science fiction shows the same setting as the aggressiveness of its aliens.
_Avoid_: Difficulty, horror level

**Alien**:
A monster of the science-fiction universe: the lurker or the melter.
_Avoid_: Xenomorph, extraterrestrial

**Lurker**:
An alien that travels through the vents, senses only movement and cocoons the players it reaches.
_Avoid_: Stalker, xenomorph

**Cocoon**:
What holds a player caught by the lurker, until it gives way or another player frees them.
_Avoid_: Web, egg

**Melter**:
An alien that attacks no one: it melts shut doors, trails resin and corrodes stations.
_Avoid_: Slug, blob

**Resin**:
The trail a melter leaves, which slows whoever walks in it.
_Avoid_: Slime, goo

**Ultrasonic beacon**:
A station where any living player drives the aliens away; it needs time to recharge.
_Avoid_: Sonar, alarm

**Elder sign**:
A station where any player, impostors included, seals away part of the Terror; each sign needs time to recharge.
_Avoid_: Ritual, seal

**Terror**:
The gauge everyone sees, which rises with time and with what the monsters do, never with deaths or ejections. When it is full, the Awakening happens.
_Avoid_: Fear, panic

**Awakening**:
The victory cause of a round whose Terror filled up: Cthulhu rises and nobody wins, impostors included.
_Avoid_: Doom, apocalypse

**Room**:
A named area of a building, of any shape, bounded by its room outline.

**Corridor**:
An unnamed area of a building that links the rooms it touches.

**Floor**:
Everything a player can stand on in a building: its rooms and corridors together.

**Wall**:
What bounds the floor of a building and stops players and sight; furniture and shut doors stop players in the same way.
_Avoid_: Barrier, partition

**Room outline**:
The line that bounds a room, along which its doors sit.
_Avoid_: Perimeter, border

**Corridor**:
A walkable link between rooms, named after the rooms it links.
_Avoid_: Hallway

**Camera**:
A device hung on a wall of a room, sweeping from side to side, that shows what is in front of it on every screen. It is named after its room.
_Avoid_: CCTV, painting, mirror

**Screen**:
A television of the building at which a living player or a ghost watches the cameras; its look and picture follow the universe.
_Avoid_: Monitor, TV, admin table

**Surveillance**:
Watching the cameras at a screen, one at a time, in their order. A round setting, off unless the host turns it on.
_Avoid_: Spying, security, camera mini-game

**Lobby**:
The waiting phase before a round, where the host sets the rules and anyone can practise.

**Round settings**:
The rules the host chooses in the lobby for the next round.
_Avoid_: Options, preferences

**Player preferences**:
The choices one player keeps on their own device (interface layout, language, sound, key bindings), never sent to the host.
_Avoid_: Settings, options

**Bot difficulty**:
The round setting deciding how cunning every bot is: naive, shrewd or devious.

**Wander**:
A bot strolling from room to room between two tasks, to see who is where.
_Avoid_: Patrol, idle

**Stalk**:
An impostor bot's way of hunting without rushing its prey: it keeps its distance, waits for the right moment and does not strike at the first chance.
_Avoid_: Chase, ambush

**Cover walk**:
An impostor bot showing itself to crewmates, far from its victim's body, after a kill, to have an alibi.
_Avoid_: Escape, getaway

**Sighting log**:
What a bot remembers of who it saw where and when, kept for part of the round and across meetings.
_Avoid_: Memory, history

**Building vote**:
A proposal to change the building, put to the human players.

**Practice**:
Trying tasks, vents, sabotages and special roles freely in the lobby, with no effect on any round. Nothing guides the player, unlike the tutorial.
_Avoid_: Training

**Tutorial**:
A solo round against bots, played on the player's own device, that walks a new player through the actions of the game, one lesson at a time. Nothing in it counts.
_Avoid_: Training, onboarding, demo

**Lesson**:
One part of the tutorial, played in the role of one team: the crew lesson or the impostor lesson.
_Avoid_: Level, chapter, mission

**Waiting player**:
A player who joined during a round and takes part from the next one.
_Avoid_: Spectator, late joiner

**Sight**:
How far a player sees through open space; walls and shut doors block it.
_Avoid_: Fog of war, vision

**Round**:
One play from role assignment to the victory of a side.
_Avoid_: Match

**Victory cause**:
Why a round ended: crew progress complete, every impostor ejected, the last impostor deserting, impostors matching the living crewmates, the boiler exploding, the jester being ejected, or the awakening.

**Fate**:
How a player's round ended: survived, killed, ejected, deserted by leaving during the round, or heartbroken when their lover died.

### Actions

**Task**:
A short chore of one or more steps, each done at a station, assigned to a crewmate.
_Avoid_: Mission, objective

**Visual task**:
A task that others can see a crewmate working on, which proves that player is not an impostor.
_Avoid_: Public task, proof task

**Decorative task**:
A visual task that only exists to be seen, so it is left out when the host turns visual tasks off.
_Avoid_: Fake task, prop task

**Crew progress**:
The share of all the crewmates' task steps already done; the crew wins when it is complete.
_Avoid_: Task bar

**Station**:
The spot of a building where a task step or a sabotage repair is done.
_Avoid_: Task point, waypoint

**Station window**:
The window a player opens at a station to do a task step or a repair, which hides the centre of their screen.
_Avoid_: Mini-game, modal, popup

**Sabotage**:
A disruption triggered by an impostor: the lights, the boiler or the communications, which the crew has to repair, or the doors, which reopen by themselves.

**Lights**:
The sabotage that shortens the crew's sight until someone switches them back on.

**Boiler**:
The sabotage that ends the round in favour of the impostors unless two players repair it in time.

**Communications**:
The sabotage that hides the tasks and the crew progress, and stops visual tasks from showing, until someone repairs it.
_Avoid_: Comms, radio

**Doors**:
The sabotage that shuts every door of one room for a short while.
_Avoid_: Lockdown

**Door**:
A closable stretch of a room outline where it meets a corridor, which blocks both passage and sight while shut.
_Avoid_: Doorway, gate

**Vent**:
A hidden opening only impostors can use, linked to other vents of its passage.
_Avoid_: Tunnel

**Body**:
What remains of a killed player until a meeting is called.
_Avoid_: Corpse

**Report**:
Calling a meeting by discovering a body.

**Emergency button**:
The place where a living player can call a meeting without a body.

**Meeting**:
The phase where living players discuss and vote.
_Avoid_: Council

**Discussion**:
The first stage of a meeting, where players talk but cannot vote yet.

**Voting**:
The second stage of a meeting, where each living player casts one vote.

**Skip**:
A vote that names nobody.
_Avoid_: Abstention, blank

**Voice chat**:
Talking through the microphone, heard only by the players the rules allow.
_Avoid_: Vocal, audio chat

**Push to talk**:
The voice chat mode where a player is only heard while holding the talk key or button; the other mode is open mic.
_Avoid_: PTT

**Quick remark**:
A ready-made sentence posted in one click during a meeting, possibly naming a player.
_Avoid_: Preset, emote

**Accusation**:
A quick remark claiming to have seen a player kill or use a vent.

**Alibi**:
A quick remark stating which room the speaker was in just before the meeting, possibly naming who was with them.

**Contradiction**:
A quick remark claiming a player's alibi is false because the speaker saw them elsewhere.
_Avoid_: Lie

**Trail**:
The rooms a player went through since the last meeting, as another player remembers them.

**Ejection**:
The removal of the player who received the most votes in a meeting.
_Avoid_: Elimination, kick

### Real life

**Real-life mode**:
A way of playing where the players walk through a real house instead of a 3D building; their phones only show tasks, role, notebook and votes.
_Avoid_: IRL mode, hybrid mode

**Station code**:
A printed QR code placed in a room of the real house; scanning it opens the station window of the task linked to it.
_Avoid_: Task QR, marker

**Badge**:
The numbered card a player wears on their back during a real-life round, taken from a reusable board and tied to them until the game ends; turned over, it marks a ghost.
_Avoid_: Label, tag

**Back code**:
The QR code printed on a badge; another player scanning it is how a kill, a poison or a power reaches its wearer, and how their body is reported.
_Avoid_: Player QR

**Survey**:
The surveyor walking through the real house before a round, scanning each station code and giving it a room and a task; the result takes the place of a building.
_Avoid_: Setup, calibration

**Surveyor**:
The connected phone, named by the host, that walks through the house to make the survey.
_Avoid_: Mapper, scout

**Meeting point**:
The place of the real house where the emergency button is and where players gather when a meeting is called.
_Avoid_: Rally point

**Gathering**:
The first stage of a real-life meeting, when players walk to the meeting point before the discussion.
_Avoid_: Assembly, regroup

**Scatter**:
The short time at the start of a real-life round and after each meeting or pause, when players spread through the house before any action is possible.
_Avoid_: Dispersal, head start

**Pause**:
A real-life round frozen at a player's request, until the host resumes it.
_Avoid_: Freeze, time-out

**Cover task**:
A task an impostor pretends to do in the real-life mode: its station window opens like a crewmate's, but it never counts in the crew progress.
_Avoid_: Fake task

### Results

**Score**:
The points a player earned in a round, out of 100: for a crewmate their tasks, the later the fewer points, right votes, reports and exposed lies; for an impostor their murders, sabotages and secret passages; plus a bonus for the winning side.
_Avoid_: Points total, rating

**Task difficulty**:
How demanding a task is, as a number of points per step; every player is given tasks adding up to the same total.
_Avoid_: Level, tier, mini-game

**Title**:
An honour awarded to the players who stood out in a round, shown in its own section of the end screen; tied players share it, and a title nobody earned is not shown.
_Avoid_: Award, badge, achievement

**Best worker**:
The title of the crewmates who finished every step of their tasks.

**Best detective**:
The title of the crewmates whose every vote named an impostor, at least one vote being cast.

**Most reliable witness**:
The title of the players who made only true quick remarks, at least two, and made them soonest after the discussion began.

**Seal keeper**:
The title of the players who used the most elder signs, at least two.

**Grand reporter**:
The title of the players who made the most true quick remarks, at least three.

**Oracle**:
The title of the ghosts who made the most right predictions, at least two.

### Sound

**Bus**:
One of the three volume channels of the game, music, ambience and effects, each set by the player on their own device. The voice has its own volume and is not a bus.
_Avoid_: Channel, track

**Ambience**:
The background bed of a universe, looping under the music: wind, hum, creaking.
_Avoid_: Background noise

**Cue**:
A short sound telling the player that something just happened, derived from two successive snapshots.
_Avoid_: Notification sound, jingle

**Ducking**:
The drop of the music and ambience volume while another player is heard, so the voice stays clear.
_Avoid_: Fade, lowering
