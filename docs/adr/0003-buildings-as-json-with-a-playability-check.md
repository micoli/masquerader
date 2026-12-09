# Buildings are JSON files, validated by one shared playability check

Buildings were TypeScript code; they are now JSON files in `src/shared/building/buildings`, read by the game and by the building editor, and any new file appears in the lobby vote without a code change. A hand-edited building can easily trap players, so `checkBuilding` (everything reachable, no station or vent on a blocked cell, a wall all around, a clear spawn) is the single definition of playable: the editor shows its issues, and a test runs it on every building file.

We accept a stricter format and an editor to maintain, in exchange for adding a building without touching game code and never shipping an unplayable one.
