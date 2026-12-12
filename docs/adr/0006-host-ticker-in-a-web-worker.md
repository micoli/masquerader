# The host's game loop is driven by a Web Worker timer

The host's browser runs the whole game, and a browser slows `setInterval` down to about once a second in a background tab, which would freeze every guest whenever the host switches tab. The loop is therefore ticked by a timer inside a Web Worker (`ticker.ts` of [p2p-game](https://github.com/micoli/p2p-game)), which keeps its pace, at 30 ticks per second, and each step is capped at 0.1 s so a stall does not make players jump.

This is not visible from the game code and looks needlessly complicated; it is what lets the host play and chat in another tab. A host whose device sleeps still stops the game, see ADR 0001.
