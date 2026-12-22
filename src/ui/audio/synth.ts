import type { Cue } from './cues'
import { isBusEnabled, isMuted } from './engine/audioBus'

const VOLUME = 0.12

// Each note: frequency in Hz, start and duration in seconds.
const TUNES: Record<Cue, { wave: OscillatorType; notes: [number, number, number][] }> = {
  start: {
    wave: 'triangle',
    notes: [
      [392, 0, 0.15],
      [523, 0.15, 0.3],
    ],
  },
  death: {
    wave: 'sawtooth',
    notes: [
      [220, 0, 0.2],
      [147, 0.2, 0.3],
      [98, 0.5, 0.6],
    ],
  },
  voting: {
    wave: 'square',
    notes: [
      [660, 0, 0.12],
      [880, 0.15, 0.2],
    ],
  },
  kill: {
    wave: 'sawtooth',
    notes: [
      [180, 0, 0.08],
      [90, 0.08, 0.25],
    ],
  },
  meeting: {
    wave: 'square',
    notes: [
      [880, 0, 0.12],
      [880, 0.2, 0.12],
      [880, 0.4, 0.3],
    ],
  },
  ejection: {
    wave: 'sine',
    notes: [
      [440, 0, 0.2],
      [330, 0.2, 0.2],
      [220, 0.4, 0.5],
    ],
  },
  alarm: {
    wave: 'square',
    notes: [
      [660, 0, 0.25],
      [440, 0.25, 0.25],
      [660, 0.5, 0.25],
      [440, 0.75, 0.25],
    ],
  },
  task: {
    wave: 'sine',
    notes: [
      [659, 0, 0.1],
      [988, 0.1, 0.2],
    ],
  },
  vent: {
    wave: 'triangle',
    notes: [
      [130, 0, 0.1],
      [196, 0.1, 0.1],
    ],
  },
  win: {
    wave: 'triangle',
    notes: [
      [523, 0, 0.15],
      [659, 0.15, 0.15],
      [784, 0.3, 0.5],
    ],
  },
  doors: {
    wave: 'sawtooth',
    notes: [
      [110, 0, 0.15],
      [82, 0.15, 0.3],
    ],
  },
  repaired: {
    wave: 'sine',
    notes: [
      [523, 0, 0.12],
      [784, 0.12, 0.3],
    ],
  },
  defeat: {
    wave: 'triangle',
    notes: [
      [392, 0, 0.25],
      [330, 0.25, 0.25],
      [262, 0.5, 0.6],
    ],
  },
}

let context: AudioContext | null = null

// Browsers only let audio start from a user gesture.
const unlock = () => {
  context ??= new AudioContext()
  void context.resume()
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock)
  // Safari does not count the start of a touch as a gesture.
  window.addEventListener('pointerup', unlock)
  window.addEventListener('keydown', unlock)
}

const tone = (audio: AudioContext, wave: OscillatorType, frequency: number, start: number, duration: number) => {
  const at = audio.currentTime + start
  const oscillator = audio.createOscillator()
  const gain = audio.createGain()
  oscillator.type = wave
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(VOLUME, at)
  gain.gain.exponentialRampToValueAtTime(0.001, at + duration)
  oscillator.connect(gain).connect(audio.destination)
  oscillator.start(at)
  oscillator.stop(at + duration)
}

export const playTune = (cue: Cue) => {
  if (!context || isMuted() || !isBusEnabled('sfx')) return
  const { wave, notes } = TUNES[cue]
  for (const [frequency, start, duration] of notes) tone(context, wave, frequency, start, duration)
}

export const playNote = (frequency: number, duration = 0.5) => {
  if (!context || isMuted() || !isBusEnabled('sfx')) return
  tone(context, 'triangle', frequency, 0, duration)
}
