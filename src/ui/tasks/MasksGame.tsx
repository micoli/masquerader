import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { shuffle } from './shuffle'
import { TaskLayout } from './TaskLayout'
import { VenetianMask, type MaskLook } from './VenetianMask'
import './MasksGame.css'

const LOOKS: MaskLook[] = [
  { color: '#b3122e', trim: '#e8c46a', ornament: 'gem' },
  { color: '#2453c4', trim: '#e8c46a', ornament: 'feather' },
  { color: '#1f8a55', trim: '#e8c46a', ornament: 'none' },
  { color: '#1d1b22', trim: '#d9dde4', ornament: 'feather' },
]
const MISMATCH_MS = 850

export const MasksGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [cards] = useState(() => shuffle([...LOOKS.keys(), ...LOOKS.keys()]))
  const [open, setOpen] = useState<number[]>([])
  const [found, setFound] = useState<number[]>([])
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const flip = (index: number) => {
    if (open.length === 2 || open.includes(index) || found.includes(cards[index])) return
    const next = [...open, index]
    setOpen(next)
    if (next.length < 2) return
    const [first, second] = next
    if (cards[first] !== cards[second]) {
      timer.current = window.setTimeout(() => setOpen([]), MISMATCH_MS)
      return
    }
    const pairs = [...found, cards[first]]
    setFound(pairs)
    setOpen([])
    if (pairs.length === LOOKS.length) onDone()
  }

  return (
    <TaskLayout hint={t.masksHint} status={validated && <span className="recorded">✓ {t.masksDone}</span>}>
      <div className={validated ? 'masks manor-panel won' : 'masks manor-panel'}>
        {cards.map((look, index) => {
          const shown = open.includes(index) || found.includes(look)
          const className = ['mask-card', shown && 'shown', found.includes(look) && 'paired'].filter(Boolean).join(' ')
          return (
            <button
              key={index}
              className={className}
              style={{ '--i': index } as CSSProperties}
              aria-label={shown ? String(look + 1) : '?'}
              onClick={() => flip(index)}
            >
              <span className="card-back" />
              <span className="card-face">
                <VenetianMask {...LOOKS[look]} />
              </span>
            </button>
          )
        })}
      </div>
    </TaskLayout>
  )
}
