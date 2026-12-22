import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { applySwap, CUPS, randomSwap, SWAPS, type Swap, swapDuration, swapPath } from './cups'
import { TaskLayout } from './TaskLayout'
import './CupsGame.css'

const SHOW_MS = 1600
const SETTLE_MS = 500
const RETRY_MS = 1600

type Phase = 'show' | 'shuffle' | 'pick' | 'reveal'

export const CupsGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [round, setRound] = useState(0)
  const [ring, setRing] = useState(() => Math.floor(Math.random() * CUPS))
  const [slots, setSlots] = useState(() => Array.from({ length: CUPS }, (_, cup) => cup))
  const [phase, setPhase] = useState<Phase>('show')
  const [swap, setSwap] = useState<Swap | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const timers = useRef<number[]>([])
  const cups = useRef<(HTMLButtonElement | null)[]>([])

  const later = (callback: () => void, ms: number) => {
    timers.current.push(window.setTimeout(callback, ms))
  }

  const startSwap = (index: number) => {
    const next = randomSwap(index)
    setSwap(next)
    setSlots((current) => applySwap(current, next))
  }

  // The ring is shown, then the cloches come down.
  useEffect(() => {
    later(() => setPhase('shuffle'), SHOW_MS)
    later(() => startSwap(0), SHOW_MS + SETTLE_MS)
    return () => timers.current.forEach(clearTimeout)
  }, [round])

  // Each swap waits for the end of the previous one on screen, so that a slow browser never cuts one short.
  // It also plays under prefers-reduced-motion: following the cloches is the game.
  useLayoutEffect(() => {
    if (!swap) return
    const front = cups.current[swap.front]!
    const back = cups.current[swap.back]!
    const shift = back.offsetLeft - front.offsetLeft
    const timing = { duration: swapDuration(swap.index), easing: 'ease-in-out' }
    const animations = [front.animate(swapPath(shift, 'front'), timing), back.animate(swapPath(-shift, 'back'), timing)]
    let cancelled = false
    Promise.all(animations.map(({ finished }) => finished)).then(
      () => {
        if (cancelled) return
        if (swap.index + 1 < SWAPS) return startSwap(swap.index + 1)
        setSwap(null)
        setPhase('pick')
      },
      () => {},
    )
    return () => {
      cancelled = true
      animations.forEach((animation) => animation.cancel())
    }
  }, [swap])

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
      status={
        (validated && <span className="recorded">✓ {t.cupsFound}</span>) || (missed && <span className="swipe-failed">{t.cupsMissed}</span>)
      }
    >
      <div className="cups manor-panel">
        {slots.map((slot, cup) => (
          <button
            key={cup}
            ref={(element) => {
              cups.current[cup] = element
            }}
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
