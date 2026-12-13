import { useEffect } from 'react'
import { useI18n } from '../../i18n/language'
import type { Snapshot } from '../../shared/core/types'
import { RoleCard } from './RoleCard'
import { LOVERS } from './roleGlyphs'

interface Props {
  snapshot: Snapshot
  onClose: () => void
}

export const RoleReveal = ({ snapshot, onClose }: Props) => {
  const { t } = useI18n()
  const { special, lover, roster } = snapshot
  const partner = roster.find((player) => player.id === lover)

  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])

  return (
    <div
      className="role-reveal"
      role="dialog"
      aria-label={t.roleYours}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="role-reveal-body">
        <h2>{t.roleYours}</h2>
        {special && <RoleCard role={special} />}
        {partner && (
          <>
            <RoleCard role={LOVERS} />
            <p className="lover-note">{t.loversWith(partner.name)}</p>
          </>
        )}
        <button className="primary" onClick={onClose}>
          {t.roleGotIt}
        </button>
      </div>
    </div>
  )
}
