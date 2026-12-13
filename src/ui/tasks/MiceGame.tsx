import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { TaskLayout } from './TaskLayout'
import './MiceGame.css'

const HOLES = 6
const GOAL = 6
const SPAWN_MS = 600
const PEEK_MS = 900
const WARN_MS = 700
const AT_ONCE = 2
const BONK_MS = 450

interface Mouse {
  id: number
  hole: number
  // A ghost shows where the mouse is about to come out; it cannot be hit yet.
  ghost: boolean
}

export const MiceGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [mice, setMice] = useState<Mouse[]>([])
  const [bonked, setBonked] = useState<Mouse[]>([])
  const [hits, setHits] = useState(0)
  const timers = useRef<number[]>([])
  const nextId = useRef(0)
  const lastHole = useRef(-1)
  const miceRef = useRef(mice)
  miceRef.current = mice

  const later = (callback: () => void, ms: number) => {
    timers.current.push(window.setTimeout(callback, ms))
  }

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // A ghost announces a free hole, never the one just used; the mouse then peeks out and hides again if nobody hits it.
  useEffect(() => {
    if (validated || hits >= GOAL) return
    const spawn = window.setInterval(() => {
      const current = miceRef.current
      if (current.length >= AT_ONCE) return
      const free = Array.from({ length: HOLES }, (_, hole) => hole).filter(
        (hole) => hole !== lastHole.current && !current.some((mouse) => mouse.hole === hole),
      )
      const hole = free[Math.floor(Math.random() * free.length)]
      const mouse = { id: nextId.current++, hole, ghost: true }
      lastHole.current = hole
      setMice([...current, mouse])
      later(() => {
        setMice((list) => list.map((candidate) => (candidate.id === mouse.id ? { ...candidate, ghost: false } : candidate)))
        later(() => setMice((list) => list.filter(({ id }) => id !== mouse.id)), PEEK_MS)
      }, WARN_MS)
    }, SPAWN_MS)
    return () => clearInterval(spawn)
  }, [validated, hits])

  const hit = (hole: number) => {
    const mouse = mice.find((candidate) => candidate.hole === hole)
    if (!mouse || mouse.ghost || validated) return
    setMice(mice.filter(({ id }) => id !== mouse.id))
    setBonked((list) => [...list, mouse])
    later(() => setBonked((list) => list.filter(({ id }) => id !== mouse.id)), BONK_MS)
    const next = hits + 1
    setHits(next)
    if (next === GOAL) onDone()
  }

  return (
    <TaskLayout hint={t.miceHint} status={validated && <span className="recorded">✓ {t.miceDone}</span>}>
      <div className={validated ? 'mice manor-panel won' : 'mice manor-panel'}>
        <div className="mouse-holes">
          {Array.from({ length: HOLES }, (_, hole) => {
            const mouse = mice.find((candidate) => candidate.hole === hole)
            const bonk = bonked.find((candidate) => candidate.hole === hole)
            return (
              <button
                key={hole}
                className="mouse-hole"
                style={{ '--i': hole } as CSSProperties}
                aria-label={String(hole + 1)}
                onPointerDown={() => hit(hole)}
              >
                <span className="hole">
                  {mouse && (
                    <span key={`${mouse.id}-${mouse.ghost}`} className={mouse.ghost ? 'mouse ghost' : 'mouse'}>
                      🐭
                    </span>
                  )}
                  {bonk && (
                    <span key={`bonk-${bonk.id}`} className="mouse bonked">
                      🐭
                    </span>
                  )}
                </span>
                {bonk && <i key={`star-${bonk.id}`} className="bonk-star" />}
                {validated && <i className="bonk-star cheer" />}
              </button>
            )
          })}
        </div>
        <div className="mice-count" aria-label={`${hits} / ${GOAL}`}>
          {Array.from({ length: GOAL }, (_, index) => (
            <span key={index} className={index < hits ? 'caught' : undefined} style={{ '--i': index } as CSSProperties} />
          ))}
        </div>
      </div>
    </TaskLayout>
  )
}
