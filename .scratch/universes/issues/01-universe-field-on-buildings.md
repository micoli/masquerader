# 01: A universe field on every building

**Status:** ready-for-agent

**Blocked by:** none

## Parent

[Spec](../spec.md)

## What to build

Add the required `universe` field (`historical`, `science-fiction`, `horror`) to the building format, its schema, the loaded `Building` and the building editor, and set it to `historical` on the six existing building files. Nothing changes for the player yet.

## Acceptance criteria

- [ ] A building file without a valid `universe` is refused by the schema
- [ ] The six existing buildings load as `historical`
- [ ] The building editor shows and edits the universe, and saves it
- [ ] `checkBuilding` test still runs on every building file
- [ ] Glossary terms respected, no new player-facing string
