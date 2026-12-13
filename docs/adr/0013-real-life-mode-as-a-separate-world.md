# Real-life mode is a separate world without geometry

The real-life mode takes place in a real house: players walk, see each other and talk, and their phones only scan codes. The `World` is built around positions, sight, collisions and doors, none of which exists there. A separate `RealWorld` in `src/shared/irl` knows rooms, stations and players, no coordinates, and reuses the pure rules (meeting, scoring, tasks, roles) that do not depend on space. It is chosen when the game is created, and goes through the same replication in `src/net` and the same host migration as the 3D game (ADR 0009).

The codes carry opaque identifiers only: a station code or a back code means nothing without the host's table. A kill, a poison, a report or a power aimed at a player is a scan of their back code; a task step is a scan of a station code. Nothing proves that the scanner stands near the code, and the game accepts it: it is played among friends in one house.

## Considered Options

- Fake positions in the existing `World`: reuses the most code, but drags sight, doors and collisions into a game that has none, and every rule would have to know which world it runs in.
- A separate app: no risk for the 3D game, but duplicates the lobby, the p2p layer, the roles and the outfits.
- A hybrid round mixing 3D and real players: doubles the rules to keep consistent (who sees whom, who can scan whom) for a case nobody asked for.
