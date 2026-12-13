import { useI18n } from '../../i18n/language'
import type { Snapshot } from '../../shared/core/types'
import { sideOf } from '../../shared/roles/roles'
import { RoleIcon } from '../roles/RoleIcon'
import { LOVERS } from '../roles/roleGlyphs'
import { PlayerTag } from './PlayerTag'

interface Props {
  snapshot: Snapshot
  onCard?: () => void
}

export const RoleBanner = ({ snapshot, onCard }: Props) => {
  const { t } = useI18n()
  const { role, special, lover, partners, roster, alive, phase } = snapshot

  if (!role || (phase !== 'playing' && phase !== 'lobby')) return null

  const side = special ? sideOf(special) : role
  const name = special ? t.roles[special].name : t[role]
  const sweetheart = roster.find((p) => p.id === lover)
  const content = (
    <>
      {special && <RoleIcon glyph={special} size={18} />}
      {alive ? `${t.youAre} : ${name}` : t.ghost}
    </>
  )

  return (
    <div className={`role-banner ${side}`}>
      {special && onCard ? (
        <button type="button" className="role-banner-card" title={t.roleShowCard} onClick={onCard}>
          {content}
        </button>
      ) : (
        <span className="role-banner-line">{content}</span>
      )}
      {sweetheart && (
        <span>
          <RoleIcon glyph={LOVERS} size={16} /> <PlayerTag player={sweetheart} />
        </span>
      )}
      {partners.map((id) => (
        <span key={id}>
          {t.partners} : <PlayerTag player={roster.find((p) => p.id === id)} />
        </span>
      ))}
    </div>
  )
}
