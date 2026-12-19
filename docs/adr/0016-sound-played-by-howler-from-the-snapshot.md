# Sound is played by Howler, derived from the snapshot

The game needs ambience, action sounds and music tied to the building, next to a voice chat that works well (ADR 0008). Howler plays the recorded files of `public/audio` through three buses, music, ambience and effects, each with its own volume kept on the device. Music and ambience loop one file per universe from the moment a player is in a building, lobby included, and crossfade when it changes; effects are the cues already derived from two successive snapshots (`cuesBetween`), plus footsteps computed from the players of the snapshot, quieter with distance. While another player is heard, music and ambience step back to a third of their volume. The voice stays out of Howler: it keeps its own audio elements and its own volume, and the new code only reads who is speaking.

Nothing is replicated: every sound comes from the snapshot a peer already has, so guests and a successor host after a migration (ADR 0009) play the same sounds without a new message. A recorded file that is missing or fails to load leaves the music and ambience silent and the effects fall back to the built-in synthesizer, so the game never depends on an asset being present.

The sound files are third-party works. Each one is credited in the credits dialog (`src/ui/audio/engine/tracks.ts`) and its licence must allow redistribution in a public repository before it is committed. No sound comes from Among Us or Impostor (ADR 0002). Sound names carry no player data (ADR 0010).

## Considered Options

- Tone.js: made for synthesis and sequencing, about fifteen times the size of Howler, with nothing for playing and looping files.
- The Web Audio API alone: full control and no dependency, but decoding, loops, fades, the autoplay unlock and the fallback would be ours to write and keep.
- Three.js `PositionalAudio`: real 3D sound, but ties audio to the renderer, and only footsteps need distance, which a volume computed from positions gives for free.
- Mixing the voice into the same graph to duck it precisely: a shared mixer, but it would put the working voice chat at risk for no gain a volume change on music and ambience does not give.

## Consequences

Echo cancellation of the microphone does not remove music played by the speakers, so the default music volume stays low. Sounds with no file yet are listed in the credits only once added. Spatial sources (a machine, water) are left for a later decision.
