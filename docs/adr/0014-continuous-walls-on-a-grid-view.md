# Walls and rooms are free polygons, while sight and paths stay on the grid

Buildings are made of rectangles on a cell grid, and every rule reads that grid. To allow rooms of any shape and walls at any angle, rooms and corridors become polygons whose vertices are rounded to a hundredth of a cell (the editor places them on a half-cell grid, or exactly on an existing side so that walls can meet), and the walls are the outline of the floor they make. Movement is continuous: a player is a circle that slides along wall segments, furniture cells (which may stand half a cell off the grid) and shut doors. Sight, paths, fog and furniture stay on the grid, which is rasterised from the polygons: a cell is floor when its centre is inside the floor, and the cells of the viewer and of the target never block sight. The two can disagree by half a cell near an oblique wall, which we accept.

A door is a stretch of a room outline, at least one cell long, where the room meets a corridor. Open, it does nothing; shut, the floor cells it runs along are shut for movement, sight and paths, like a piece of furniture. A station, a vent or a sabotage point is a cell and a direction, not a room corner; its room is deduced from where it stands. The existing buildings are migrated without changing their play, checked by comparing the old and the new floor grid cell by cell.

Only the host computes movement and sight, and guests render replicas of positions that are already floats, so neither the replication nor host migration (ADR 0009) changes.

## Considered Options

- Staircase walls on the grid only (L and T rooms, diagonals one cell at a time): about a quarter of the cost and no risk to balance, but the walls are never really oblique.
- Exact sight by casting rays against wall segments: consistent with movement, but it rewrites sight, the fog, the kill range and the voice for a gain that stays under half a cell.
- A navigation mesh for the bots: cleaner paths, but heavy, and the grid with clearance for the player's circle is enough.
- Walls of their own around every room, with doors as openings: richer layouts, but a thin wall between two floor cells is invisible to a grid view, so it needs sight on cell edges or a one-cell wall band that redraws every building. Left for later.
- Furniture at any position and angle: doubles the work for little, since stations and the editor are built on cells.

## Consequences

- Movement now slides along every wall, including the straight ones, which changes the feel slightly.
- The building check must also refuse passages narrower than a cell, polygons that cross themselves, and doors outside a room outline.
- Delivered in four steps, each leaving the game playable: geometry and migration, then movement and doors, then free stations and wall rendering, then the editor.
