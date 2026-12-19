# Sentry for errors, performance and usage, without personal data

There is no game server, so nothing tells us when a browser crashes, how smooth the game runs or how it is played. Every peer reports its own errors, traces and per-minute performance measures (frame rate, host tick, round trip between peers, send rate of each guest) to one Sentry project; usage is a structured Sentry log per game hosted, game resumed from a saved game, round started, round ended, round abandoned and tutorial completed, sent by the host alone since only it knows the whole round, and by the successor after a host migration; the tutorial log carries no attribute and is sent by the player's own device once both lessons, crew and impostor, are finished. Production, the dev server and the local network report, each as its own environment, given the DSN by a GitHub variable or a local `.env`; `?debug=N` and the bot simulation never do.

Nothing personal is sent: no player names, no chat, no game code (the page path `/game/<code>` is rewritten to `/game/:code` in every event, span, log and breadcrumb, since the code is the secret of the room), no IP address, no session replay, no identifier kept on the device, hence no consent banner. Sentry still derives a coarse location, city and country, from the connection when it receives an event, without storing the IP address; we accept it, as it cannot be turned off from the browser and identifies nobody. The price is that visitors cannot be told apart from visits. A round abandoned because the host disappeared without a successor is not counted, since nobody is left to report it.

## Considered Options

- A dedicated analytics tool next to Sentry (Plausible, Umami, PostHog): richer traffic reports, but a second tool, a second script and a second account for a hobby project.
- Metrics per attribute instead of one log per round: cheaper to chart, but any breakdown not planned in advance is lost, whereas one record per round can be sliced afterwards.
- Letting Sentry store the IP address: finer location and visitors told apart, but ties every event to an IP address, which would call for consent.
