import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { playNote } from '../audio/sound'
import { TaskLayout } from './TaskLayout'
import './PianoGame.css'

const NOTES = [262, 294, 330, 349, 392]
const ROUNDS = [3, 4]
const LEAD_MS = 700
const NOTE_MS = 450
const GAP_MS = 200
const PRESS_MS = 220
const NEXT_ROUND_MS = 800
const REPLAY_MS = 1400
const WIN_NOTE_MS = 110
// Black keys sit after these white keys, as between do-ré, ré-mi and fa-sol.
const SHARPS_AFTER = [0, 1, 3]

type Phase = 'listen' | 'play' | 'wrong'

const compose = (length: number) => {
  const melody: number[] = []
  while (melody.length < length) {
    const note = Math.floor(Math.random() * NOTES.length)
    if (note !== melody[melody.length - 1]) melody.push(note)
  }
  return melody
}

export const PianoGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [melody] = useState(() => compose(ROUNDS[ROUNDS.length - 1]))
  const [round, setRound] = useState(0)
  const [replays, setReplays] = useState(0)
  const [phase, setPhase] = useState<Phase>('listen')
  const [typed, setTyped] = useState(0)
  const [lit, setLit] = useState<number | null>(null)
  const timers = useRef<number[]>([])

  const later = (callback: () => void, ms: number) => {
    timers.current.push(window.setTimeout(callback, ms))
  }

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  useEffect(() => {
    if (!validated) return
    NOTES.forEach((frequency, note) => later(() => playNote(frequency, 0.3), note * WIN_NOTE_MS))
  }, [validated])

  // The piano plays the first notes of the melody, one more each round, then hands over.
  useEffect(() => {
    setPhase('listen')
    setTyped(0)
    let at = LEAD_MS
    melody.slice(0, ROUNDS[round]).forEach((note) => {
      later(() => {
        setLit(note)
        playNote(NOTES[note])
      }, at)
      later(() => setLit(null), at + NOTE_MS)
      at += NOTE_MS + GAP_MS
    })
    later(() => setPhase('play'), at)
  }, [round, replays])

  const press = (note: number) => {
    if (phase !== 'play' || validated) return
    setLit(note)
    playNote(NOTES[note], 0.35)
    later(() => setLit(null), PRESS_MS)
    if (note !== melody[typed]) {
      setPhase('wrong')
      later(() => setReplays(replays + 1), REPLAY_MS)
      return
    }
    const next = typed + 1
    setTyped(next)
    if (next < ROUNDS[round]) return
    setPhase('listen')
    if (round === ROUNDS.length - 1) return onDone()
    later(() => setRound(round + 1), NEXT_ROUND_MS)
  }

  const caption = phase === 'play' ? t.pianoYourTurn : t.pianoListen

  return (
    <TaskLayout
      hint={t.pianoHint}
      status={
        (validated && <span className="recorded">✓ {t.pianoDone}</span>) ||
        (phase === 'wrong' && <span className="swipe-failed">{t.pianoWrong}</span>)
      }
    >
      <div className={validated ? 'piano manor-panel won' : 'piano manor-panel'}>
        <div className="music-stand">
          <small>{validated ? '♪' : caption}</small>
          <div className="mice-count">
            {ROUNDS.map((_, index) => (
              <span key={index} className={index < round || validated ? 'caught' : undefined} />
            ))}
          </div>
        </div>
        <div className={phase === 'play' ? 'piano-keys playable' : 'piano-keys'}>
          {validated &&
            NOTES.map((_, note) => (
              <i key={note} className="flying-note" style={{ '--i': note } as CSSProperties}>
                ♪
              </i>
            ))}
          {NOTES.map((_, note) => (
            <button
              key={note}
              className={lit === note ? 'piano-key lit' : 'piano-key'}
              style={{ '--i': note } as CSSProperties}
              aria-label={t.pianoNotes[note]}
              onPointerDown={() => press(note)}
            >
            </button>
          ))}
          {SHARPS_AFTER.map((note) => (
            <span key={note} className="sharp" style={{ '--at': note + 1 } as CSSProperties} />
          ))}
        </div>
      </div>
    </TaskLayout>
  )
}
