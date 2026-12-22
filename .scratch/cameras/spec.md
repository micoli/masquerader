# Cameras: watch the rooms of the building from a screen

**Status:** ready-for-agent

## Problem Statement

A player only knows what happened in front of their own eyes. Staying alive and informed means following others around, and an impostor who is alone in a room has nothing to fear from the rest of the building. The roadmap calls for surveillance.

## Solution

**Cameras** hung on the walls of rooms sweep from side to side. A television-like **screen** in the building lets a living player or a ghost watch them, one at a time, with previous and next buttons: this is **surveillance**. Watching costs time and keeps the watcher away from their tasks, and a light on every camera warns that someone may be looking. The host turns surveillance on in the round settings; it is off by default.

The terms are in the glossary and the replication choice in ADR 0017.

## User Stories

1. As a host, I want to turn surveillance on in the round settings, off by default, so that a round without it plays as before.
2. As a player, I want to open a screen from the cell in front of it, so that I watch the cameras like I use any station.
3. As a player, I want previous and next buttons, and the left and right keys, to go through the cameras in their order, wrapping around.
4. As a player, I want the window to reopen on the camera I watched last.
5. As a player, I want a caption with the room name and the position in the sequence (such as "Library · 2/5"), so that I know where I am looking.
6. As a player, I want to see, live, the players, bodies, monsters and visual tasks in front of the camera, with names, so that what I see can be told at a meeting.
7. As a player, I want walls and shut doors to block the camera, and an open door to let it see through, so that it behaves like sight.
8. As a player, I want the camera to sweep from side to side, the same way for everyone, so that timing matters.
9. As a player, I want the picture black and white in the historical universe, in colour in science fiction, and green and white in horror.
10. As a player, I want the screen to look like a cathode-ray set, a flat screen or a green cathode-ray set according to the universe.
11. As a player, I want a light on every camera while anyone watches a screen, so that I know I may be filmed without knowing by which one.
12. As a player, I want the window closed by Escape, by moving or by a meeting, like other station windows.
13. As a ghost, I want to use screens too.
14. As a lost player, I cannot use screens.
15. As a crewmate, I want the communications sabotage to turn the picture to static.
16. As a crewmate, I want the lights sabotage to shorten what cameras see, as it shortens my sight.
17. As an impostor, I want to use screens like anyone, to check whether a room is safe.
18. As an impostor, I want the mimic and the madness creature to fool the camera too, so that footage is not proof.
19. As a player in the lobby, I want to try the screens in practice even when surveillance is off.
20. As a player, I want every string in English and French.
21. As a building author, I want to hang a camera on a room wall in the building editor, and set its direction, its sweep and its index.
22. As a building author, I want a new camera to take the next free index, so that I only edit it to reorder.
23. As a building author, I want to see the camera's swept cone on the plan, so that I can aim it.
24. As a building author, I want to place a screen like any piece of furniture, without choosing its look.
25. As a building author, I want the playability check to refuse cameras without a screen, a screen without cameras, duplicate indexes, a camera outside a room and a screen nobody can reach.
26. As a player, I want every shipped building to have one screen and four to six cameras.

## Implementation Decisions

- **Building format**: a building gains optional lists of cameras and screens. A camera hangs on a room outline like a hanging (room, point of the outline) on the inner face, with a direction in 24ths of a turn, a sweep amplitude of 0, 30, 60 or 90 degrees on each side, and an index. Its name is the room's. The building formatter and the parser carry both lists.
- **Camera optics**: horizontal field of view of 60 degrees; a full back-and-forth takes 8 s. The heading is a pure function of the round's time, shared by host and guests, so it needs no replication of its own.
- **What a camera sees**: a pure function of camera, time and world state: inside the field of view, within range, not behind a wall or a shut door. Range is the normal crew sight, shortened by the lights sabotage and by a darkened room. It does not depend on who is watching.
- **Replication** (ADR 0017): a new action tells the host which camera a player watches, or none. The host adds to that player's snapshot only the players, mimics, monsters and bodies that camera sees; vented players and ghosts are never filmed. The host refuses the action if the player is not at a screen, is lost, or surveillance is off outside the lobby. It stops the watching on a meeting, on leaving the screen and at the end of the round. The watched camera survives host migration.
- **Filmed against seen**: what a camera shows must not leak into the watcher's own view of the building, minimap, sighting or trail memory.
- **Watching light**: the snapshot carries a single flag, true while anyone watches, never who nor which camera.
- **Rendering**: a second perspective view of the same scene from the camera's place, high on the wall and tilted down, shown in the surveillance window. Walls that the isometric view cuts must hold up from any angle. A colour filter per universe applies to the picture only. Phones are a constraint: render the second view only while the window is open.
- **Models**: screen and camera are new props of the Node props script; the screen has one variant per universe, chosen from the building's universe.
- **Surveillance window**: a station window, with the existing rules for opening and closing. Left and right keys change camera and therefore do not close it; other movement does. It does not count as working on a task and shows no visual task.

## Testing Decisions

Test behaviour through the existing seams, next to the code:

- `World` and its snapshot: who receives what when watching, refusals, sabotages, meeting, end of round, ghosts, lost players, the watching flag, host migration.
- The pure camera functions: heading over time, field of view, range, walls and doors.
- The playability check and the building format: round trip and each refusal.
- The session layer: the action and the snapshot reach a guest.
- A story for the surveillance window.

## Out of Scope

- Bots watching screens or avoiding cameras (separate issue).
- Real-life mode and tutorial.
- Guest register (admin table).
- Recording, replay, zoom, steering a camera by hand.
- Sound through cameras.

## Further Notes

- Assumption not discussed with the maintainer: the Terror also shortens camera range, as it shortens sight.
- Assumption not discussed with the maintainer: the left and right movement keys change camera; other movement keys close the window.
- The roadmap entry "paintings and mirrors" is replaced by this feature; update the roadmap, the rules and the spec of the game, which lists cameras as out of scope.
