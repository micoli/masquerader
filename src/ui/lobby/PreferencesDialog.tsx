import { useEffect, useRef } from 'react'
import { useI18n } from '../../i18n/language'
import { type OutfitAccess, OutfitButton } from '../outfit/OutfitButton'
import { PreferencesTab } from './PreferencesTab'

export const PreferencesDialog = ({ outfit, onClose }: { outfit?: OutfitAccess; onClose: () => void }) => {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="preferences-dialog"
      aria-label={t.lobbyTabs.preferences}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <header>
        <h2>{t.lobbyTabs.preferences}</h2>
        <button aria-label={t.close} title={t.close} onClick={onClose}>
          ✕
        </button>
      </header>
      <div className="preferences-body">
        {outfit && <OutfitButton {...outfit} />}
        <PreferencesTab />
      </div>
    </dialog>
  )
}
