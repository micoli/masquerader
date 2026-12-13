import { type CSSProperties, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { shuffle } from './shuffle'
import { TaskLayout } from './TaskLayout'
import './KeypadGame.css'

const LENGTH = 5
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const TONES = ['#f87171', '#fb923c', '#fbbf24', '#a3e635', '#34d399', '#22d3ee', '#60a5fa', '#a78bfa', '#f472b6', '#e5e7eb']

const tone = (digit: number | string): CSSProperties => ({ '--tone': TONES[Number(digit)] }) as CSSProperties

const colored = (text: string) =>
  [...text].map((char, index) => (
    <span key={index} style={char === '·' ? undefined : tone(char)}>
      {char}
    </span>
  ))

export const KeypadGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [code] = useState(() => Array.from({ length: LENGTH }, () => Math.floor(Math.random() * 10)).join(''))
  const [typed, setTyped] = useState('')
  const [digits] = useState(() => shuffle(DIGITS))

  const press = (digit: number) => {
    const next = typed + digit
    if (next === code) {
      setTyped(next)
      return onDone()
    }
    setTyped(code.startsWith(next) ? next : '')
  }

  return (
    <TaskLayout
      hint={
        <>
          {t.keypadHint} : <strong className="code">{colored(code)}</strong>
        </>
      }
    >
      <div className="vault manor-panel">
        <output className="dial">{colored(typed.padEnd(LENGTH, '·'))}</output>
        <div className={validated ? 'keypad sparkle' : 'keypad'}>
          {digits.map((digit, index) => (
            <button
              key={digit}
              style={{ ...tone(digit), '--delay': `${((index * 7) % 10) * 70}ms` } as CSSProperties}
              onClick={() => press(digit)}
            >
              {digit}
            </button>
          ))}
        </div>
      </div>
    </TaskLayout>
  )
}
