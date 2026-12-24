# Frozen behaviour of the 3D game

Whole rounds between bots and saves of a former version, with what they gave when they were recorded. They run with `npm test`, and any difference means that the 3D game changed.

- `rounds.json`: the outcome of 36 seeded rounds, and a digest of all that was said, voted and seen.
- `saves/`: saves made by the version deployed on 2026-12-24. They stand for the games of the players and are never made again. `saves.json` holds a digest of what the players see once each is resumed.

When the change is wanted, `npm run freeze` records the new results, and the pull request says why they changed.
