# Host migration to a replicated successor

When the host left, the game ended for everyone, and in peer-to-peer play that was the most common way to lose a game, mostly through crashes, closed tabs or sleeping phones rather than a deliberate exit. The host now keeps one human player, the successor, supplied with the whole game state, tokens included, every 10 s and right after every event that changes the outcome (kill, report, vote, ejection, task step, sabotage, phase change). If the host stays unreachable for 10 s, the successor takes over and resumes the round, losing at most the last few seconds of movement and timers.

This partly supersedes ADR 0001: the successor's client knows every role while it still plays. To limit it, the successor is preferably a ghost, who can no longer vote or talk to the living, then the living human who joined first, and only then a waiting player; it is shown in the roster so everyone knows. A host that comes back after the switch yields to the one with the higher epoch and rejoins as a guest.

## Considered Options

- Rescuing only the lobby, losing the round: keeps roles secret but does not save the game, which is what players lose.
- Handing the state over when the host leaves: secret until the host leaves, but misses crashes and sleeping devices, which are most departures.
- Two successors: survives a double failure but doubles the clients that know the roles.
