import { createLoopDirector } from './loopDirector'

// Crossfades to the theme of the universe; null fades the music out.
export const playMusic = createLoopDirector({ folder: 'music', bus: 'music' })
