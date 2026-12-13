# Guided lessons: crew and impostor

Status: ready-for-human

Implemented on `feat/tutorial`: the lesson scenarios in `src/shared/tutorial`, the local session in `src/net/tutorialSession.ts`, the panel, goal marker, home entry and offer in `src/ui/tutorial` and `src/ui/screens`, the `tutorial.completed` log in `src/monitoring/tutorialUsage.ts`.

## Left to check by hand

- Play both lessons on a phone and on a keyboard with rebound keys.
- Bots may report the body or repair the lights before the player does: the step is then skipped or finished by them.
