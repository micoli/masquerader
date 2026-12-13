import { type CSSProperties, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { CodexSymbol } from './CodexSymbol'
import { around, cycle, matches, randomPuzzle } from './codex'
import { TaskLayout } from './TaskLayout'
import './CodexGame.css'

export const CodexGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [{ target, start }] = useState(randomPuzzle)
  const [code, setCode] = useState(start)

  const turn = (wheel: number) => {
    if (validated) return
    const next = cycle(code, wheel)
    setCode(next)
    if (matches(next, target)) onDone()
  }

  return (
    <TaskLayout hint={t.codexHint} status={validated && <span className="recorded">✓ {t.codexDone}</span>}>
      <div className={validated ? 'codex manor-panel cheering' : 'codex manor-panel'}>
        <div className="goal" role="img" aria-label={t.codexTarget}>
          {target.map((symbol, index) => (
            <CodexSymbol key={index} symbol={symbol} />
          ))}
        </div>
        <div className="wheels">
          {code.map((symbol, index) => (
            <div key={index} className="wheel" style={{ '--index': index } as CSSProperties}>
              <div className="window">
                <div key={symbol} className="strip">
                  <CodexSymbol symbol={around(symbol).before} className="past" />
                  <CodexSymbol symbol={symbol} className="face" />
                  <CodexSymbol symbol={around(symbol).after} className="next" />
                </div>
              </div>
              <button aria-label={`${t.codexWheel} ${index + 1}`} onClick={() => turn(index)}>
                <span className="arrow" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </TaskLayout>
  )
}
