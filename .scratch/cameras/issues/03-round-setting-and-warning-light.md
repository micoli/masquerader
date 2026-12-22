# 03: Surveillance round setting, warning light and lobby practice

**Status:** ready-for-agent

**Blocked by:** 01

## Parent

[Spec](../spec.md)

## What to build

Surveillance becomes a round setting, off by default. While anyone watches a screen, a light is on on every camera. Screens work in lobby practice whatever the setting.

## Acceptance criteria

- [ ] Off by default; screens and cameras then stay as decor and the host refuses to watch
- [ ] The setting is kept with the other host settings and survives host migration
- [ ] The snapshot carries one flag, never who nor which camera
- [ ] The light turns off when the last watcher leaves
- [ ] Screens work in the lobby with the setting off
- [ ] Strings in English and French; rules document updated
