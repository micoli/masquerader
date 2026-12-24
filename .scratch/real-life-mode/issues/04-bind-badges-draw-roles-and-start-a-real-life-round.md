# 04: Bind badges, draw roles and start a real-life round

**Status:** done

**Blocked by:** 03

**Source:** migrated from GitHub issue 24

## Parent

[Spec](../spec.md)

## What to build

A round starts with every player bound to their badge and shown their role. In the lobby each player scans their own badge to bind it to their place, their colour and their role for this game; the host cannot start until every player has done so, and the binding lasts until the game ends. Roles are drawn among the ones that need neither a position nor a sight (the others are greyed in the lobby). At the start each phone shows its role, everyone pins their badge on their back, the scatter (15, 30 or 60 s, 30 by default) runs, then the cooldowns start as in the 3D game.

## Acceptance criteria

- [x] A player cannot take a badge already bound, and a bound badge is shown as taken to the host
- [x] The start button waits for every badge of the players
- [x] Only the roles that need neither position nor sight can be drawn; the others are greyed with their reason
- [x] The role is shown on the player's phone only; the snapshot of another player never carries it
- [x] The scatter runs before any cooldown or action is available
- [x] The bindings last from one round to the next and are cleared when the game ends; scanning another free badge in the lobby changes them
- [x] The role, notebook, sabotages and powers are in a panel shown only while a button is held, present for every player
- [x] The house rules are shown in the lobby
- [x] Covered through the host-game interface, including save and restore during the countdown
- [x] Every player-facing string exists in English and French

## Comments

- The start has a phase of its own, 15 s to read the role in the hidden panel and to pin the badge, before the scatter.
- The roles left out and their reasons are in `src/shared/realLife/realRoles.ts`; the hidden panel is `HoldPanel` and `SecretCard`.
- The notebook, the sabotages and the powers join the hidden panel with their own tickets (09 to 11).
