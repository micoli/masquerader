# 04: Bind badges, draw roles and start a real-life round

**Status:** ready-for-agent

**Blocked by:** 03

**Source:** migrated from GitHub issue 24

## Parent

[Spec](../spec.md)

## What to build

A round starts with every player bound to their badge and shown their role. In the lobby each player scans their own badge to bind it to their place, their colour and their role for this game; the host cannot start until every player has done so, and the binding is forgotten after the game. Roles are drawn among the ones that need neither a position nor a sight (the others are greyed in the lobby). At the start each phone shows its role, everyone pins their badge on their back, a 30 s countdown runs, then the cooldowns start as in the 3D game.

## Acceptance criteria

- [ ] A player cannot take a badge already bound, and a bound badge is shown as taken to the host
- [ ] The start button waits for every badge of the players; a dedicated host has no badge and does not count
- [ ] Only the roles that need neither position nor sight can be drawn; the others are greyed with their reason
- [ ] The role is shown on the player's phone only; the snapshot of another player never carries it
- [ ] The countdown of 30 s runs before any cooldown or action is available
- [ ] The bindings are cleared when the game ends
- [ ] Covered through the host-game interface, including save and restore during the countdown
- [ ] Every player-facing string exists in English and French
