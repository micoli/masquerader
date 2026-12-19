import { useEffect } from 'react'
import type { Universe } from '../../shared/building/buildingSchema'
import { playAmbience } from './engine/ambienceDirector'
import { playMusic } from './engine/musicDirector'

// Music and the ambient bed follow the universe of the building as soon as the player is in a building.
export const useMusic = (universe: Universe | undefined, audible: boolean) => {
  useEffect(() => {
    const current = audible && universe ? universe : null
    playMusic(current)
    playAmbience(current)
  }, [universe, audible])

  useEffect(
    () => () => {
      playMusic(null)
      playAmbience(null)
    },
    [],
  )
}
