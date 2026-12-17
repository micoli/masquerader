# 03: Wall skins and floor textures of the new universes

**Status:** ready-for-agent

**Blocked by:** 01

## Parent

[Spec](../spec.md)

## What to build

Add procedural wall skins and floor textures for science fiction (for instance panel, grating) and horror (for instance obsidian, ritual) in `wallSkins.ts`, drawn on canvas like the current ones. `metal` is reused. They are accepted by the schema and offered in the building editor.

## Acceptance criteria

- [ ] New values in `WALL_SKINS` and `FLOOR_TEXTURES`, validated by the schema
- [ ] Every new skin and texture renders in the game and in the building editor preview
- [ ] The editor lists them, grouped by universe
- [ ] Existing buildings are unchanged
