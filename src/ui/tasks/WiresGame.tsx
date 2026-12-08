import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { shuffle } from './shuffle'

const WIRES = ['#e5383b', '#2f6fed', '#ffd60a', '#2b9348']

export const WiresGame = ({ onDone }: { onDone: () => void }) => {
  const { t } = useI18n()
  const [targets] = useState(() => shuffle(WIRES))
  const [picked, setPicked] = useState<string | null>(null)
  const [joined, setJoined] = useState<string[]>([])

  const join = (color: string) => {
    if (color !== picked) return setPicked(null)
    const next = [...joined, color]
    setJoined(next)
    setPicked(null)
    if (next.length === WIRES.length) onDone()
  }

  const wire = (color: string, onClick: () => void) => (
    <button
      key={color}
      className={color === picked ? 'wire picked' : 'wire'}
      style={{ background: color }}
      aria-label={color}
      disabled={joined.includes(color)}
      onClick={onClick}
    />
  )

  return (
    <>
      <p>{t.wiresHint}</p>
      <div className="wires">
        <div>{WIRES.map((color) => wire(color, () => setPicked(color)))}</div>
        <div>{targets.map((color) => wire(color, () => join(color)))}</div>
      </div>
    </>
  )
}
