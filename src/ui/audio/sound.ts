import type { Cue } from './cues'
import { playSfx } from './engine/sfxPlayer'
import { playNote as playSynthNote } from './synth'

export { isMuted, setMuted } from './engine/audioBus'

export const play = (cue: Cue) => playSfx(cue)

export const playNote = playSynthNote
