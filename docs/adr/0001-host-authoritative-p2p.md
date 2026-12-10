---
status: partly superseded by ADR-0009 (the game survives the host leaving)
---

# Host-authoritative peer-to-peer game

There is no game server: the host's browser runs the whole game, guests connect to it through Trystero, and each guest only receives what their character can see or hear, so hidden roles cannot be read from network traffic. We accept that the host could cheat and that the game ends when the host leaves, in exchange for free static hosting and the mechanism already proven in night-owls.
