# Saved game on the host device

Host migration (ADR 0009) saves a game only while a human successor is still connected. When the host and the successor disappear together, or the host plays alone with guests who are not eligible, everyone loses the round. While host takeover is on, the host now also writes its saved game to its own device (IndexedDB, one entry per game code, last game only, expiring after 24 h; turning host takeover off erases it): the same world, seats, join counter and epoch as the replica, written on the same events and every 10 s. Guests no longer leave when the host is lost with no successor; they wait on the frozen game, with a counter of how long the host has been unreachable, and take their place back with their token when the host reopens the game URL and chooses to resume. Resuming starts at the saved epoch plus one, holds every other human place as away (60 s from the return), and yields to any host with a higher epoch.

Roles and seat tokens now sit unencrypted on the host's disk. The host already knows them, so nothing new reaches a player, but anyone with access to that browser profile can read them or take a place. We accept it, as the data lives on the device that already ran the game.

## Considered Options

- Persisting nothing, relying on migration alone: no secret at rest, but every double failure still ends the game.
- Persisting on the successor as well: survives a host crash followed by a successor crash, but doubles the devices holding roles on disk, which ADR 0009 sought to limit.
- Resuming automatically on opening the URL: faster, but would overwrite a game already taken over by a successor; the host first looks for a live host for several seconds and then asks.
