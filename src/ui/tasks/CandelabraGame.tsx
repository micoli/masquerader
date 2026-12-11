import { useEffect, useState, type PointerEvent } from 'react'
import { useI18n } from '../../i18n/language'
import { Candle } from './Candle'
import { TaskLayout } from './TaskLayout'
import './CandelabraGame.css'

const CANDLES = 5
const DRAUGHT_MS = 2200
const DRAUGHT_NOTICE_MS = 900

export const CandelabraGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [lit, setLit] = useState<boolean[]>(() => Array(CANDLES).fill(false))
  const [match, setMatch] = useState<{ x: number; y: number } | null>(null)
  const [draught, setDraught] = useState(false)
  const complete = lit.every(Boolean)

  useEffect(() => {
    if (complete) onDone()
  }, [complete])

  // Only blows once two candles burn, and never undoes the finished candelabra.
  useEffect(() => {
    if (complete) return
    const timer = setInterval(() => {
      setLit((list) => {
        const burning = list.flatMap((flame, index) => (flame ? [index] : []))
        if (burning.length < 2 || burning.length === CANDLES) return list
        const blown = burning[Math.floor(Math.random() * burning.length)]
        setDraught(true)
        return list.map((flame, index) => flame && index !== blown)
      })
    }, DRAUGHT_MS)
    return () => clearInterval(timer)
  }, [complete])

  useEffect(() => {
    if (!draught) return
    const timer = setTimeout(() => setDraught(false), DRAUGHT_NOTICE_MS)
    return () => clearTimeout(timer)
  }, [draught])

  const light = (index: number) => setLit((list) => (list[index] ? list : list.map((flame, i) => flame || i === index)))

  // A touch keeps its target while it moves, so the candle under the finger is looked up.
  const strike = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    setMatch({ x: event.clientX - box.left, y: event.clientY - box.top })
    const candle = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-candle]')
    if (candle) light(Number(candle.dataset.candle))
  }

  return (
    <TaskLayout
      hint={t.candelabraHint}
      status={
        (validated && <span className="recorded">✓ {t.candelabraDone}</span>) ||
        (draught && <span className="swipe-failed">{t.candelabraDraught}</span>)
      }
    >
      <div
        className="candelabra manor-panel"
        onPointerDown={strike}
        onPointerMove={(event) => event.buttons && strike(event)}
        onPointerUp={() => setMatch(null)}
        onPointerLeave={() => setMatch(null)}
      >
        {lit.map((flame, index) => (
          <Candle key={index} index={index} lit={flame} label={`${t.candelabraCandle} ${index + 1}`} onLight={() => light(index)} />
        ))}
        {match && <span className="match" style={{ left: match.x, top: match.y }} />}
      </div>
    </TaskLayout>
  )
}
