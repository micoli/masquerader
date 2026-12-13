import type { FormEvent } from 'react'
import { useI18n } from '../../i18n/language'
import { CODE_LENGTH } from '../common/invite'

interface Props {
  code: string
  onCode: (code: string) => void
  onCreate: () => void
  onJoin: (event: FormEvent) => void
  onTutorial: () => void
}

export const HomeGameSection = ({ code, onCode, onCreate, onJoin, onTutorial }: Props) => {
  const { t } = useI18n()

  return (
    <section className="home-section home-game" aria-label={t.gameSection}>
      <h2>{t.gameSection}</h2>
      <div className="home-cards">
        <div className="home-card">
          <h3>{t.createGame}</h3>
          <button className="primary" onClick={onCreate}>
            {t.createButton}
          </button>
        </div>
        <form className="home-card" onSubmit={onJoin}>
          <h3>{t.joinGame}</h3>
          <div className="inline-field">
            <input
              type="text"
              aria-label={t.gameCode}
              placeholder={t.code}
              autoComplete="off"
              value={code}
              maxLength={CODE_LENGTH}
              onChange={(e) => onCode(e.target.value.trim().toUpperCase())}
            />
            <button disabled={code.length !== CODE_LENGTH}>{t.join}</button>
          </div>
        </form>
        <div className="home-card">
          <h3>{t.tutorial.menu}</h3>
          <p>{t.tutorial.menuText}</p>
          <button onClick={onTutorial}>{t.tutorial.start}</button>
        </div>
      </div>
    </section>
  )
}
