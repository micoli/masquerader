import { useState } from 'react'
import { useI18n } from '../../i18n/language'

const LENGTH = 5
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]

export const KeypadGame = ({ onDone }: { onDone: () => void }) => {
  const { t } = useI18n()
  const [code] = useState(() => Array.from({ length: LENGTH }, () => Math.floor(Math.random() * 10)).join(''))
  const [typed, setTyped] = useState('')

  const press = (digit: number) => {
    const next = typed + digit
    if (next === code) return onDone()
    setTyped(code.startsWith(next) ? next : '')
  }

  return (
    <>
      <p>
        {t.keypadHint} : <strong className="code">{code}</strong>
      </p>
      <output className="code">{typed.padEnd(LENGTH, '·')}</output>
      <div className="keypad">
        {DIGITS.map((digit) => (
          <button key={digit} onClick={() => press(digit)}>
            {digit}
          </button>
        ))}
      </div>
    </>
  )
}
