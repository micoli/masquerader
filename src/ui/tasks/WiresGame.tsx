import { useLayoutEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { shuffle } from './shuffle'
import { WireCables, type Picked, type Side, type Terminals } from './WireCables'

const WIRES = ['#e5383b', '#2f6fed', '#ffd60a', '#2b9348']

export const WiresGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [targets] = useState(() => shuffle(WIRES))
  const [picked, setPicked] = useState<Picked | null>(null)
  const [joined, setJoined] = useState<string[]>([])
  const board = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<{ width: number; height: number; terminals: Record<string, Terminals> } | null>(
    null,
  )

  useLayoutEffect(() => {
    const frame = board.current!.getBoundingClientRect()
    const anchor = (color: string, side: Side) => {
      const rect = board.current!.querySelector(`[data-side="${side}"][data-color="${color}"]`)!.getBoundingClientRect()
      return { x: (side === 'left' ? rect.right : rect.left) - frame.left, y: rect.top + rect.height / 2 - frame.top }
    }
    setLayout({
      width: frame.width,
      height: frame.height,
      terminals: Object.fromEntries(WIRES.map((color) => [color, { left: anchor(color, 'left'), right: anchor(color, 'right') }])),
    })
  }, [])

  // A wire can be picked from either side; picking another one switches to it.
  const choose = (color: string, side: Side) => {
    if (picked?.color !== color || picked.side === side) return setPicked({ color, side })
    const next = [...joined, color]
    setJoined(next)
    setPicked(null)
    if (next.length === WIRES.length) onDone()
  }

  const wire = (color: string, side: Side) => (
    <button
      key={color}
      data-side={side}
      data-color={color}
      className={picked?.color === color && picked.side === side ? 'wire picked' : 'wire'}
      style={{ background: color }}
      aria-label={color}
      disabled={joined.includes(color)}
      onClick={() => choose(color, side)}
    />
  )

  return (
    <>
      <p>{t.wiresHint}</p>
      <div className="wires" ref={board}>
        {layout && <WireCables {...layout} targets={targets} joined={joined} picked={picked} energized={validated} />}
        <div>{WIRES.map((color) => wire(color, 'left'))}</div>
        <div>{targets.map((color) => wire(color, 'right'))}</div>
      </div>
    </>
  )
}
