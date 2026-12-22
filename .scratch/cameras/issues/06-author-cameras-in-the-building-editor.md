# 06: Place cameras and screens in the building editor

**Status:** done

**Blocked by:** 02

## Parent

[Spec](../spec.md)

## What to build

The building editor hangs a camera on the inner face of a room wall, with direction, sweep amplitude and index, draws its swept cone on the plan and in the 3D preview, and places a screen like furniture. The playability check enforces the camera rules.

## Acceptance criteria

- [x] A new camera takes the next free index, which can be edited
- [x] A camera follows its wall when the room is moved or reshaped, as hangings do
- [x] The swept cone is drawn on the plan
- [x] Refused: cameras without a screen, a screen without cameras, duplicate indexes, a camera outside a room, an unreachable screen
- [x] Tests for the edits and each refusal
