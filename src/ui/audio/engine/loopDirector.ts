import { Howl } from 'howler'
import type { Universe } from '../../../shared/building/buildingSchema'
import { type Bus, isBusEnabled, onBusChange, playbackVolume } from './audioBus'

const FADE_MS = 1500

// Howler types the getter of a sound's volume as number | Howl.
const volumeOf = (howl: Howl, id: number) => Number(howl.volume(id))

const DUCK_FADE_MS = 250

// Howler never stops the previous fade of a sound addressed by id, and a fade with equal bounds never ends:
// the stale timers keep rewriting the old volume, so the music cannot be lowered (seen on Firefox).
const fadeTo = (howl: Howl, id: number, target: number, duration: number) => {
  const from = volumeOf(howl, id)
  howl.volume(from, id)
  if (from === target) return
  howl.fade(from, target, duration, id)
}

interface Options {
  folder: string
  bus: Bus
}

interface Loop {
  howl: Howl
  id: number | null
  stopTimer: ReturnType<typeof setTimeout> | null
}

// One looping file per universe, crossfaded when the universe changes; null fades everything out.
export const createLoopDirector = ({ folder, bus }: Options) => {
  const dir = `${import.meta.env.BASE_URL}audio/${folder}/`
  const loops = new Map<Universe, Loop>()
  let current: Universe | null = null

  const loopOf = (universe: Universe): Loop => {
    const existing = loops.get(universe)
    if (existing) return existing
    const howl = new Howl({ src: [`${dir}${universe}.mp3`], loop: true, volume: 0, html5: true })
    const loop = { howl, id: null, stopTimer: null }
    loops.set(universe, loop)
    return loop
  }

  const fadeOut = (universe: Universe) => {
    const loop = loops.get(universe)
    if (!loop || loop.id === null) return
    const { howl, id } = loop
    fadeTo(howl, id, 0, FADE_MS)
    // A stopped sound is reusable, a paused one is not: Howler would start a second sound next time.
    loop.stopTimer = setTimeout(() => {
      howl.stop(id)
      loop.id = null
      loop.stopTimer = null
    }, FADE_MS)
  }

  const fadeIn = (universe: Universe) => {
    if (!isBusEnabled(bus)) return
    const loop = loopOf(universe)
    if (loop.stopTimer) clearTimeout(loop.stopTimer)
    loop.stopTimer = null
    if (loop.id === null) {
      loop.id = loop.howl.play()
      loop.howl.volume(0, loop.id)
    }
    fadeTo(loop.howl, loop.id, playbackVolume(bus), FADE_MS)
  }

  onBusChange(() => {
    if (!current) return
    const loop = loops.get(current)
    if (!isBusEnabled(bus)) {
      if (loop && loop.id !== null && !loop.stopTimer) fadeOut(current)
      return
    }
    if (!loop || loop.id === null || loop.stopTimer) {
      fadeIn(current)
      return
    }
    fadeTo(loop.howl, loop.id, playbackVolume(bus), DUCK_FADE_MS)
  })

  return (universe: Universe | null) => {
    if (universe === current) return
    if (current) fadeOut(current)
    current = universe
    if (universe) fadeIn(universe)
  }
}
