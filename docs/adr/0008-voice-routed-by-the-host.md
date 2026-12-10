# Voice travels peer to peer, routed by the host

Players can talk with their microphone. Audio is too heavy for the host to relay, so each peer sends its voice straight to the others through Trystero. Muting voices on the receiving side would let a modified client hear ghosts or players across the building, which breaks ADR 0001. Instead the host decides who hears whom (`src/shared/rules/voice.ts`) and sends each peer a route: the peers it may talk to and the volume of each voice it plays. Each peer gives every listener its own copy of the microphone and disables it whenever that listener may not hear it, so a client only ever receives the voices it is allowed to hear.

We accept that a sender could ignore its route and speak to anyone, which only leaks its own voice, and that 10 players make up to 9 outgoing audio streams per device.
