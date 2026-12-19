import { useEffect, useRef } from 'react'
import { useI18n } from '../../i18n/language'
import { MUSIC_SET, TRACKS } from '../audio/engine/tracks'

export const CreditsDialog = ({ onClose }: { onClose: () => void }) => {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="credits-dialog"
      aria-label={t.credits}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <header>
        <h2>{t.credits}</h2>
        <button className="help-close" aria-label={t.close} title={t.close} onClick={onClose}>
          ✕
        </button>
      </header>
      <section>
        <h3>{t.creditsMusic}</h3>
        <ul>
          {Object.entries(TRACKS).map(([universe, track]) => (
            <li key={universe}>
              <a href={track.url} target="_blank" rel="noreferrer noopener">
                {track.title}
              </a>{' '}
              — {track.artist}
              <small> ({t.universes[universe as keyof typeof t.universes]})</small>
            </li>
          ))}
        </ul>
        <p>
          {t.creditsFrom}{' '}
          <a href={MUSIC_SET.url} target="_blank" rel="noreferrer noopener">
            {MUSIC_SET.title}
          </a>{' '}
          — {MUSIC_SET.artist}
        </p>
      </section>
    </dialog>
  )
}
