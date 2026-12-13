import { type CSSProperties, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { TaskLayout } from './TaskLayout'
import { CAPACITY, isSolved, pour, randomPuzzle } from './vials'
import './VialsGame.css'

const LIQUIDS = ['#ef4444', '#3b82f6', '#4ade80']

export const VialsGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [start] = useState(randomPuzzle)
  const [vials, setVials] = useState(start)
  const [picked, setPicked] = useState<number | null>(null)

  const choose = (index: number) => {
    if (validated) return
    if (picked === null) return vials[index]!.length > 0 ? setPicked(index) : undefined
    if (picked === index) return setPicked(null)
    const next = pour(vials, picked, index)
    // A refused pour moves the selection instead.
    if (!next) return setPicked(vials[index]!.length > 0 ? index : null)
    setPicked(null)
    setVials(next)
    if (isSolved(next)) onDone()
  }

  const reset = () => {
    if (validated) return
    setPicked(null)
    setVials(start)
  }

  return (
    <TaskLayout hint={t.vialsHint} status={validated && <span className="recorded">✓ {t.vialsDone}</span>}>
      <div className={validated ? 'vials manor-panel cheering' : 'vials manor-panel'}>
        <div className="rack" role="group" aria-label={t.vialsBoard}>
          {vials.map((vial, index) => (
            <button
              key={index}
              className={picked === index ? 'vial picked' : 'vial'}
              style={{ '--index': index } as CSSProperties}
              aria-label={`${t.vialsVial} ${index + 1}`}
              aria-pressed={picked === index}
              onClick={() => choose(index)}
            >
              {Array.from({ length: CAPACITY }, (_, level) => (
                <span
                  key={level}
                  className="layer"
                  style={{ background: vial[level] === undefined ? 'transparent' : LIQUIDS[vial[level]!] }}
                />
              ))}
            </button>
          ))}
        </div>
        <button className="reset" disabled={validated} onClick={reset}>
          ↺ {t.vialsReset}
        </button>
      </div>
    </TaskLayout>
  )
}
