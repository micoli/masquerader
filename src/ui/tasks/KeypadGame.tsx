import { useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { shuffle } from './shuffle'

const LENGTH = 5
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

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
    <>
      <p>
        {t.keypadHint} : <strong className="code">{code}</strong>
      </p>
      <output className="code">{typed.padEnd(LENGTH, '·')}</output>
      <div className={validated ? 'keypad sparkle' : 'keypad'}>
        {digits.map((digit, index) => (
          <button key={digit} style={{ '--delay': `${((index * 7) % 10) * 70}ms` } as CSSProperties} onClick={() => press(digit)}>
            {digit}
          </button>
        ))}
      </div>
    </>
  )
}
