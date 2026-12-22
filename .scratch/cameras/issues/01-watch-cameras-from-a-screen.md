# 01: Watch the cameras of one building from a screen

**Status:** done

**Blocked by:** None

## Parent

[Spec](../spec.md)

## What to build

The first full path, on the manor only. The building format gains cameras and screens (see the spec), with one screen and at least two cameras written by hand in the manor. A living player or a ghost opens a screen from the cell in front of it and gets the surveillance window: a perspective view from a fixed camera, previous and next buttons, the caption. The host is told which camera is watched and adds to that player's snapshot only what it sees (ADR 0017). Plain placeholder model for screen and camera, no sweep, no filter, surveillance always on.

Demoable on its own: from the manor screen, watch another room and see a bot walk through it.

## Acceptance criteria

- [x] Buildings with and without cameras and screens load and format back identically
- [x] The window opens at a screen only; previous and next wrap in index order; it reopens on the last camera
- [x] The caption shows the room name and position, such as Library · 2/5
- [x] Field of view 60 degrees, range of crew sight, walls and shut doors blocking; vented players and ghosts never filmed
- [x] What the camera shows does not appear in the watcher's own view, minimap, sighting or trail memory
- [x] The host refuses to watch away from a screen or for a lost player, and stops on a meeting, on leaving and at the end of the round
- [x] Left and right keys change camera; Escape, a meeting or other movement close the window
- [x] The second view is rendered only while the window is open
- [x] Watching survives host migration
- [x] World, session and camera function tests; a story for the window
- [x] Strings in English and French
