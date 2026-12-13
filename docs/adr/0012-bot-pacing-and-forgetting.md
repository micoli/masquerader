# Bot pacing and forgetting

Bots chained tasks without pause and rushed their prey, which made them easy to read for human players. They now wander between tasks, impostor bots stalk and take cover walks, and a sighting log outlives meetings. Difficulty changes the quality of these behaviours (where a bot wanders, how long it holds back, how long it remembers), never the speed at which it works, so the crew's progress does not depend on it (see the Bots rules).

The bots' brains (sighting log, suspicion) are not part of the state replicated to the successor (ADR 0009) nor of the saved game (ADR 0011): after a host migration or a resume, bots start again with nothing remembered.

## Considered Options

- Replicating the brains: bots would keep their memory across a migration, but the 10 s replica would grow and need a serialisation to maintain for a rare event.
- Replicating only durable clues: cheaper, but half a memory is harder to explain than none.
- Slowing bots down by difficulty: rejected so that the crew's progress stays the same at every level.
