# Ghosts: something to do until the end of the round

**Status:** ready-for-agent

## Problem Statement

A player killed early waits a long time for the end of the round. A ghost sees everything, finishes their tasks and, as an impostor, still sabotages; once that is done nothing is left, and ghosts can only write to each other during meetings.

## Solution

Three occupations for human ghosts, none of which influences the living:

- a **ghost chat** open for the whole round;
- **follow**: the view, and what is heard, centred on a living player;
- **predictions** on the next victim and the next ejected player, rewarded by the **Oracle** title.

They are always on, with no round setting. The terms are in the glossary.

## User Stories

1. As a ghost, I want to write to the other ghosts between meetings, so that I am not alone until the next one.
2. As a new ghost, I want to read the earlier messages of the round, so that I join the conversation.
3. As a waiting player, I want to read and write in the ghost chat, as I already share the ghosts' voice.
4. As a living player, I never receive a ghost message, a prediction or the fact that I am followed.
5. As a ghost, I want to follow a living player and go to the previous or next one, by key or touch button.
6. As a ghost, I want to hear the living around the player I follow.
7. As a ghost, I want my first move to give me my own view back.
8. As a ghost, I want the view to stay 3 s where the followed player died or left, so that I do not miss the scene.
9. As a ghost, I want to predict the next victim and the next ejected player, or that nobody will be ejected.
10. As a ghost, I want to see the other ghosts' predictions as they are made.
11. As a dead impostor, I want the same occupations as any ghost.
12. As a player, I want the end screen to show the right predictions and the Oracle title.
13. As a ghost, I want the chat and predictions to survive a host migration and a resume.
14. As a player, I want every string in English and French.

## Implementation Decisions

### Ghost chat

- One thread per round, shared by the meetings and the time between them: up to 200 characters a message, the last 50 kept, cleared when a round starts. It has its own limit, so ghosts and the living do not push out each other's messages.
- Only ghosts and waiting players receive it or write in it. In a meeting, they still read the living in the meeting chat.
- Roles stay hidden from ghosts, as today.

### Follow

- Targets are the living players, bots and players hidden in vents included. The ghost's own position does not change.
- Two new rebindable commands, previous and next, on physical keys `KeyQ` and `KeyT` by default, plus two touch buttons. They act for ghosts only; the first press starts following.
- The host is told who is followed, or nobody, and refuses it from the living. Voice is then computed from the followed player's position with the existing ghost rules; ghosts are still heard everywhere.
- Any movement or a meeting stops it. On the target's death or departure, the view stays in place for 3 s, then returns to the ghost.

### Predictions

- **Next victim**: a living player, changeable at any time. It is right when that player is the next one murdered and the choice has been held for at least 10 s. A lover's heartbreak neither counts nor resolves it.
- **Next ejected**: a living player or nobody, changeable until voting opens, or until the meeting starts when the discussion is set to 0 s. A tie or a winning skip makes "nobody" right.
- A prediction is cleared once resolved, right or wrong. One still open at the end of the round is ignored.
- Human ghosts only: neither bots nor waiting players predict.
- The host judges them. Only ghosts and waiting players receive them during the round.
- The score out of 100 does not change. **Oracle** goes to the most right predictions, at least two; ties share it. The end screen shows each player's count.

### Interface

- One foldable ghost panel: the two predictions above the chat, with an unread badge, folded by default on phones.
- In a meeting, the chat stays where it is and the ejection prediction shows next to the player cards.

### Continuity

- The thread, open predictions with their held time, and counts are part of the replicated and saved game (ADR 0009, ADR 0011). Older saved games still load.
- Chat never reaches telemetry (ADR 0010).

## Testing Decisions

Test behaviour through the existing seams, next to the code: `World` and its snapshot (who receives and may do what), voice, titles, saved game and session layer. Stories for new components.

## Out of Scope

- Any ghost influence on the living: haunting, guardian angel.
- Predicting who the impostors are: a victim sees their killer.
- Extra ghost tasks, mini-games between ghosts, early-round immunity.
- Real-life mode, tutorial and bots.

## Further Notes

Assumptions not discussed with the maintainer:

- Waiting players see predictions, but cannot follow.
- A poison death counts as a murder.
- An open prediction naming a player who dies otherwise or leaves is cleared without being judged.
- Several deaths at the same instant are judged in the order the host records them.
