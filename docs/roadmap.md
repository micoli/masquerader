# Roadmap

Ideas for after V1, not commitments. Terms are defined in [GLOSSARY.md](../GLOSSARY.md); the current rules are in [rules.md](rules.md). Every new mechanic stays off by default so that a V1 round plays the same.

## Recommended order

1. Visual tasks.
2. Communications and doors sabotages: small, fits the existing sabotage code.
3. Special roles, starting with the Forger, the Fortune teller, the Poisoner and the Jester.

## Gameplay

### Special roles

A power is used once a round, once between two meetings (counted from the start of the round or the end of a meeting), or after a cooldown like the kill.

#### Drawing the roles

- In the lobby, the host turns roles on and gives each a chance: 0, 25, 50, 75 or 100 %. None is on by default.
- At the start of a round, the teams are drawn first, as today.
- Then each active role, in random order, is rolled against its chance; when it passes, it replaces a plain player of its team drawn at random. A neutral replaces a crewmate, and only from 6 players.
- A role is drawn at most once a round, and a player gets at most one role.
- At least 2 plain crewmates stay. Some pairs are forbidden, such as a Valet as the only impostor.
- Lovers, when on, are drawn last among all players, special roles included.
- Each player only receives their own role. Impostors see who their allies are, not their roles.

#### Telling the player

- **Reveal**: at the start of the round, a card shows the role's name, a picture, its goal and its power in one sentence each, and how often it can be used.
- **Role banner**: shows the special role; a click or a long press opens the card again.
- **Power button**: next to kill, report and use, with the power's icon and a key that can be rebound. It stays greyed while the power is not ready, with a cooldown gauge or "after the meeting", and lights up when a target is in range.
- **Results**: a private message gives the outcome, such as "Pantalone and Colombina are on the same team", and is kept in a notebook that can be read during meetings.
- **Passive roles**, such as the Penitent or the Archivist, have no button; the card reminds what they do.
- **Lobby**: a roles page shows every role's card, and practice lets a player try one, as walking as an impostor does today.
- **End screen**: shows each player's role and what they did with their power.

#### Crewmates

| Role | Power | Use | Limit |
| --- | --- | --- | --- |
| Butler | Reads the guest register from anywhere, with names: who was in each room 10 s ago. | Once between two meetings | No roles; already 10 s old. |
| Bodyguard | Picks one player to protect; a kill on them fails and the bodyguard is warned. | Once between two meetings | Never themselves. |
| Perfumer | Scents a player: for 30 s, a trail shows where they walk. | Cooldown 30 s | One player at a time; the trail fades fast. |
| Doorman | Logs who enters and leaves a chosen room. | Once a round | Vents escape the log. |
| Fortune teller | Draws a card on a player: learns whether they are on the same team as another player picked at random. | Once between two meetings | Relative answer only. |
| Firefighter | Repairs the boiler alone by holding both stations' repair for 8 s. | At each boiler sabotage | Stands still while doing it. |
| Penitent | When ejected while innocent, the impostor who voted for them first is revealed; when no impostor did, everyone is told so. | Passive | Only pays off once dead. |
| Archivist | Sees each vote as it is cast, while the others wait for the vote to close. | Passive, in each meeting | Their own vote is cast blind like everyone's. |

#### Impostors

| Role | Power | Use | Limit |
| --- | --- | --- | --- |
| Poisoner | Delayed kill, in place of the kill: the victim dies 20 s later, wherever they are. | Kill cooldown | The victim can still talk in voice chat meanwhile. |
| Pickpocket | Steals the task step a crewmate is doing; they must start it again. | Cooldown 30 s | Can be seen doing it. |
| Forger | Takes the colour and outfit of a nearby player for 15 s. | Cooldown 45 s | Two copies of the same player walk around; the real one may have an alibi. |
| Black widow | Their victim's nearest witness is muted, in voice and chat, during the next meeting and can only vote. | Passive, at each kill | The silence is itself a clue. |
| Prompter | Turns the lights off in one room only. | Sabotage cooldown | Shorter than the lights sabotage. |
| Illusionist | Leaves a fake body that vanishes when reported, calling a meeting with no victim. | Once a round | A fake body makes players wary. |
| False witness | In a meeting, posts a quick remark in another player's name. | Once a round | The player can deny it. |
| Valet | Cannot kill; brings an ejected impostor back to life at the spawn point. | Once a round | Useless until an impostor is ejected. |

#### Neutrals

A neutral replaces a crewmate and has their own goal.

- Living neutrals do not count towards parity: the impostors win when they are at least as many as the living crewmates.
- A neutral who reaches their goal wins, and the round goes on; at the end, the winning team is shown with them. The Jester is the exception: their ejection ends the round.

| Role | Goal |
| --- | --- |
| Jester | Wins when ejected. |
| Blackmailer | Wins when a player secretly picked at the start is ejected. |
| Gambler | Bets before each vote on who is ejected; wins after three right bets. |

#### Lovers

Lovers are a link drawn on top of the roles, not a role: two players of any team, each keeping their role and team. When one dies, so does the other. Besides their team's victory, they win if both are alive at the end.

### Sabotages

- **Communications**: the task list and the crew progress are hidden until repaired at one station.
- **Doors**: the doors of a chosen room close for 10 s. Needs doors in the building JSON and the editor.

### Surveillance

- **Guest register**: an admin table showing how many players are in each room.
- **Paintings and mirrors**: cameras that show a room, watched from one station.

### Visual tasks

- Some steps are seen by everyone nearby, such as lighting a candelabra: whoever does it is cleared. Off when communications are sabotaged.

### Round settings

- Walking speed, sight range, short, long and common tasks, anonymous ejections, 3 impostors from 10 players.

## Social

- **Meeting help**: last rooms where each player was seen by the viewer, time of the death.
- **Bots**: impostor bots that make up an alibi or accuse, memory of who they met where, difficulty levels.
- **Tutorial**: a solo round against bots that explains each action.

## Technical

- **Phones**: levels of detail for props, cheaper shadows, a low-end profile.

## Content

- **Buildings**: an outdoor garden maze, a theatre, a liner.
- **Ambience**: ball music that grows tense as crewmates fall, events such as fireworks or the music stopping.
