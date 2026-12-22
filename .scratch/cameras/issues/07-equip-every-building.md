# 07: Give every building its screen and cameras

**Status:** ready-for-human

**Blocked by:** 04, 05, 06

## Parent

[Spec](../spec.md)

## What to build

Each shipped building gets one screen and four to six cameras, placed with the editor. Walls cut for the isometric view are checked from each camera. The roadmap, the rules and the game spec are brought up to date.

## Acceptance criteria

- [x] Every building passes the playability check
- [x] No camera shows holes or missing walls, in each universe
- [ ] Frame rate checked on a phone with the window open
- [x] Roadmap entry replaced; rules and game spec no longer list cameras as out of scope

## Comments

Cameras and screens were placed by a script (five cameras per building, the best wall of the five best rooms), not by hand in the editor; every view was checked in the browser. Left for a human: the frame rate on a phone, and moving cameras that read poorly in the editor.
