import { Howl } from 'howler'
import type { Cue } from '../cues'
import { playTune } from '../synth'
import { busVolume, isMuted } from './audioBus'

const SFX_DIR = `${import.meta.env.BASE_URL}audio/sfx/`

// Footsteps have no synthesized stand-in: a beep per step would only annoy.
export type Sfx = Cue | 'step'

const sounds = new Map<Sfx, Howl | 'missing'>()

const load = (cue: Sfx): Howl => {
  const howl = new Howl({
    src: [`${SFX_DIR}${cue}.mp3`],
    preload: true,
  })
  howl.once('loaderror', () => sounds.set(cue, 'missing'))
  sounds.set(cue, howl)
  return howl
}

export const preloadSfx = (cues: readonly Sfx[]) => cues.forEach((cue) => sounds.get(cue) ?? load(cue))

// Plays the recorded file of the cue; the built-in synthesizer stands in while no file exists.
export const playSfx = (cue: Sfx, gain = 1) => {
  if (isMuted()) return
  const sound = sounds.get(cue) ?? load(cue)
  if (sound === 'missing' || sound.state() !== 'loaded') return cue === 'step' ? undefined : playTune(cue)
  sound.volume(busVolume('sfx') * gain)
  sound.play()
}
