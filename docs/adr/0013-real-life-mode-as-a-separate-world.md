# Real-life mode is a separate world without geometry

The real-life mode takes place in a real house: players walk, see each other and talk, and their phones only scan codes. The `World` is built around positions, sight, collisions and doors, none of which exists there. A separate `RealWorld` in `src/shared/realLife` knows rooms, stations and players, no coordinates. It is chosen when the game is created, and plugs into the peer-to-peer module as a second `HostGame`, so replication, the saved game and host migration (ADR 0009) are shared with the 3D game. The rules of the mode are in [real-life.md](../real-life.md).

The codes carry opaque identifiers only: a station code or a back code means nothing without the host's table. Everything aimed at a player is a scan of their back code; a task step is a scan of a station code. Nothing proves that the scanner stands near the code, and the game accepts it: it is played among friends in one house.

## Consequences

- **Some shared rules must be extracted first.** Scoring, role drawing and most of the meeting are already free of space. `tasks` and `sabotage` take a `Building`, `death` drops bodies at coordinates and `powers` measures distances: their pure part has to be separated before `RealWorld` can use it.
- **The peer-to-peer module must change for the dedicated host.** `HostSession` always seats the host, and a former host who comes back is added as a player. It needs a host without a seat, and a guest without a seat for a dedicated host returning after a migration.
- **Snapshot and save carry the mode**, so a guest picks its screens from the first snapshot with an ordinary invite link, and a save is restored in the right world.
- **A lost connection means nothing.** A locked phone may drop its connection, so the 60 s that turn an away player into a deserter in the 3D game would end rounds by accident. In `RealWorld` a place is kept until the host removes it.
- **The host is the weak point.** A host who pockets their phone freezes everyone: the dedicated host is the recommended setup and host migration is on by default, unlike in the 3D game.
- **Secrecy moves from the network to the room.** Snapshots still hide roles, but people also look over shoulders: the screens and the answers to a scan must look the same for every team.
- **Part of the rules is held by people**, not by the game: staying where you died, keeping silent as a ghost, turning the badge over.

## Considered Options

- Fake positions in the existing `World`: reuses the most code, but drags sight, doors and collisions into a game that has none, and every rule would have to know which world it runs in.
- A separate app: no risk for the 3D game, but duplicates the lobby, the p2p layer, the roles and the outfits.
- A hybrid round mixing 3D and real players: doubles the rules to keep consistent (who sees whom, who can scan whom) for a case nobody asked for.
- Codes that change, or a proof of presence, against photographed codes: needs screens or beacons in every room, for a cheat that friends can settle by talking.
