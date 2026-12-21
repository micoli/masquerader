import { Howl } from 'howler'
import type { Cue } from '../cues'
import { playTune } from '../synth'
import { isBusEnabled, isMuted, playbackVolume } from './audioBus'

const SFX_DIR = `${import.meta.env.BASE_URL}audio/sfx/`

// Footsteps have no synthesized stand-in: a beep per step would only annoy.
export type Sfx = Cue | 'step'

// A failed load may be a passing network error: try the file again after a while.
const RETRY_MS = 30_000

const sounds = new Map<Sfx, Howl | 'missing'>()

const load = (cue: Sfx): Howl => {
  const howl = new Howl({
    src: [`${SFX_DIR}${cue}.mp3`],
    preload: true,
  })
  howl.once('loaderror', () => {
    sounds.set(cue, 'missing')
    setTimeout(() => sounds.delete(cue), RETRY_MS)
  })
  sounds.set(cue, howl)
  return howl
}

export const preloadSfx = (cues: readonly Sfx[]) => cues.forEach((cue) => sounds.get(cue) ?? load(cue))

// Plays the recorded file of the cue; the built-in synthesizer stands in while no file exists.
export const playSfx = (cue: Sfx, gain = 1) => {
  if (isMuted() || !isBusEnabled('sfx')) return
  const sound = sounds.get(cue) ?? load(cue)
  if (sound === 'missing' || sound.state() !== 'loaded') return cue === 'step' ? undefined : playTune(cue)
  // The volume belongs to this instance: other steps still playing keep theirs.
  const id = sound.play()
  sound.volume(playbackVolume('sfx') * gain, id)
}
