# 01: Watch the cameras of one building from a screen

**Status:** ready-for-agent

**Blocked by:** None

## Parent

[Spec](../spec.md)

## What to build

The first full path, on the manor only. The building format gains cameras and screens (see the spec), with one screen and at least two cameras written by hand in the manor. A living player or a ghost opens a screen from the cell in front of it and gets the surveillance window: a perspective view from a fixed camera, previous and next buttons, the caption. The host is told which camera is watched and adds to that player's snapshot only what it sees (ADR 0017). Plain placeholder model for screen and camera, no sweep, no filter, surveillance always on.

Demoable on its own: from the manor screen, watch another room and see a bot walk through it.

## Acceptance criteria

- [ ] Buildings with and without cameras and screens load and format back identically
- [ ] The window opens at a screen only; previous and next wrap in index order; it reopens on the last camera
- [ ] The caption shows the room name and position, such as Library · 2/5
- [ ] Field of view 60 degrees, range of crew sight, walls and shut doors blocking; vented players and ghosts never filmed
- [ ] What the camera shows does not appear in the watcher's own view, minimap, sighting or trail memory
- [ ] The host refuses to watch away from a screen or for a lost player, and stops on a meeting, on leaving and at the end of the round
- [ ] Left and right keys change camera; Escape, a meeting or other movement close the window
- [ ] The second view is rendered only while the window is open
- [ ] Watching survives host migration
- [ ] World, session and camera function tests; a story for the window
- [ ] Strings in English and French
