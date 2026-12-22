# 02: Cameras sweep from side to side

**Status:** done

**Blocked by:** 01

## Parent

[Spec](../spec.md)

## What to build

Each camera oscillates around its direction by its amplitude, a full back-and-forth in 8 s. The heading is a pure function of the round's time, so host and guests agree without replicating it. What the camera sees follows the sweep, and the camera prop turns in the building.

## Acceptance criteria

- [x] Amplitudes of 0, 30, 60 and 90 degrees on each side
- [x] Two players watching the same camera see the same heading
- [x] A player enters and leaves the snapshot as the sweep passes over them
- [x] The prop in the building turns with the heading
- [x] Heading function tested
