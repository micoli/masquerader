import { createLoopDirector } from './loopDirector'

// The background bed of the universe: wind, hum, creaking.
export const playAmbience = createLoopDirector({ folder: 'ambience', bus: 'ambience' })
