import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { CODE_DIGITS, CODE_LENGTH, encode, type Pulse, randomCode } from './morse'
import { TaskLayout } from './TaskLayout'
import './MorseGame.css'

const Signal = ({ pulses }: { pulses: Pulse[] }) => (
  <span className="signal" aria-hidden="true">
    {pulses.map((pulse, index) => (
      <i key={index} className={pulse === '.' ? 'dot' : 'dash'} />
    ))}
  </span>
)

export const MorseGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [code] = useState(randomCode)
  const [entered, setEntered] = useState<number[]>([])
  const [wrong, setWrong] = useState(false)

  const press = (digit: number) => {
    if (validated) return
    const next = [...entered, digit]
    setWrong(false)
    if (next.length < CODE_LENGTH) return setEntered(next)
    if (next.every((value, index) => value === code[index])) {
      setEntered(next)
      return onDone()
    }
    setEntered([])
    setWrong(true)
  }

  const classes = ['morse', 'manor-panel', validated && 'locked', wrong && 'wrong'].filter(Boolean).join(' ')

  return (
    <TaskLayout hint={t.morseHint} status={validated && <span className="recorded">✓ {t.morseDone}</span>}>
      <div className={classes}>
        <div className="board">
          <div className="message" role="img" aria-label={t.morseMessage}>
            {code.map((digit, index) => (
              <Signal key={index} pulses={encode(digit)} />
            ))}
          </div>
          <ul className="chart" aria-label={t.morseChart}>
            {CODE_DIGITS.map((digit) => (
              <li key={digit}>
                <b>{digit}</b>
                <Signal pulses={encode(digit)} />
              </li>
            ))}
          </ul>
        </div>
        <div className="entry" aria-live="polite">
          {code.map((_, index) => (
            <span key={index} className="digit">
              {entered[index] ?? ''}
            </span>
          ))}
        </div>
        <div className="pad">
          {CODE_DIGITS.map((digit) => (
            <button key={digit} onClick={() => press(digit)}>
              {digit}
            </button>
          ))}
        </div>
      </div>
    </TaskLayout>
  )
}
