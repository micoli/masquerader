import type { FormEvent } from 'react'
import { useI18n } from '../../i18n/language'
import type { Universe } from '../../shared/building/buildingSchema'
import { CODE_LENGTH } from '../common/invite'

interface Props {
  universe: Universe
  code: string
  onCode: (code: string) => void
  onCreate: () => void
  onCreateReal: (seatless: boolean) => void
  onJoin: (event: FormEvent) => void
}

export const HomeGameSection = ({ universe, code, onCode, onCreate, onCreateReal, onJoin }: Props) => {
  const { t } = useI18n()

  return (
    <section className="home-section home-game" aria-label={t.gameSection}>
      <h2>{t.gameSection}</h2>
      <div className="home-cards">
        <div className="home-card">
          <h3>{t.home[universe].createGame}</h3>
          <button className="primary" onClick={onCreate}>
            {t.createButton}
          </button>
        </div>
        <div className="home-card">
          <h3>{t.real.create}</h3>
          <p>{t.real.createNote}</p>
          <button className="primary" onClick={() => onCreateReal(true)}>
            {t.real.playUnseated}
          </button>
          <small>{t.real.unseatedNote}</small>
          <button onClick={() => onCreateReal(false)}>{t.real.playSeated}</button>
        </div>
        <form className="home-card" onSubmit={onJoin}>
          <h3>{t.home[universe].joinGame}</h3>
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
      </div>
    </section>
  )
}
