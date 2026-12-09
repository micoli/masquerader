import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { TaskLayout } from './TaskLayout'
import './CupsGame.css'

const CUPS = 3
const SWAPS = 5
const SHOW_MS = 1600
const SETTLE_MS = 500
const FIRST_SWAP_MS = 800
const LAST_SWAP_MS = 650
const RETRY_MS = 1600

type Phase = 'show' | 'shuffle' | 'pick' | 'reveal'

interface Swap {
  front: number
  back: number
}

const swapDuration = (index: number) => FIRST_SWAP_MS + ((LAST_SWAP_MS - FIRST_SWAP_MS) * index) / (SWAPS - 1)

export const CupsGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [round, setRound] = useState(0)
  const [ring, setRing] = useState(() => Math.floor(Math.random() * CUPS))
  const [slots, setSlots] = useState(() => Array.from({ length: CUPS }, (_, cup) => cup))
  const [phase, setPhase] = useState<Phase>('show')
  const [swap, setSwap] = useState<Swap | null>(null)
  const [speed, setSpeed] = useState(FIRST_SWAP_MS)
  const [picked, setPicked] = useState<number | null>(null)
  const timers = useRef<number[]>([])
  const slotsRef = useRef(slots)
  slotsRef.current = slots

  const later = (callback: () => void, ms: number) => {
    timers.current.push(window.setTimeout(callback, ms))
  }

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // The ring is shown, the cloches come down, then two of them trade places at a time, a little faster each time.
  useEffect(() => {
    let at = SHOW_MS
    later(() => setPhase('shuffle'), at)
    at += SETTLE_MS
    for (let index = 0; index < SWAPS; index++) {
      const duration = swapDuration(index)
      later(() => {
        const current = slotsRef.current
        const a = Math.floor(Math.random() * CUPS)
        const b = (a + 1 + Math.floor(Math.random() * (CUPS - 1))) % CUPS
        const front = current.indexOf(a)
        const back = current.indexOf(b)
        setSpeed(duration)
        setSwap({ front, back })
        setSlots(current.map((slot, cup) => (cup === front ? b : cup === back ? a : slot)))
      }, at)
      at += duration
    }
    later(() => {
      setSwap(null)
      setPhase('pick')
    }, at)
  }, [round])

  const pick = (cup: number) => {
    if (phase !== 'pick') return
    setPicked(cup)
    setPhase('reveal')
    if (cup === ring) return onDone()
    later(() => {
      setRing(Math.floor(Math.random() * CUPS))
      setPicked(null)
      setPhase('show')
      setRound(round + 1)
    }, RETRY_MS)
  }

  const lifted = (cup: number) => (phase === 'show' && cup === ring) || (phase === 'reveal' && (cup === picked || cup === ring))
  const missed = phase === 'reveal' && picked !== ring

  const cupClass = (cup: number) =>
    ['cup', lifted(cup) && 'lifted', swap?.front === cup && 'swap-front', swap?.back === cup && 'swap-back', phase === 'pick' && 'pickable']
      .filter(Boolean)
      .join(' ')

  return (
    <TaskLayout
      hint={t.cupsHint}
      status={
        (validated && <span className="recorded">✓ {t.cupsFound}</span>) || (missed && <span className="swipe-failed">{t.cupsMissed}</span>)
      }
    >
      <div className="cups manor-panel" style={{ '--swap': `${speed}ms` } as CSSProperties}>
        {slots.map((slot, cup) => (
          <button
            key={cup}
            className={cupClass(cup)}
            style={{ '--slot': slot } as CSSProperties}
            aria-label={String(slot + 1)}
            disabled={phase !== 'pick'}
            onClick={() => pick(cup)}
          >
            {cup === ring && <span className="ring">💍</span>}
            <span className="cloche" />
            <span className="platter" />
          </button>
        ))}
      </div>
    </TaskLayout>
  )
}
