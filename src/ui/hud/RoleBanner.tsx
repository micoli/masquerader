import { useI18n } from '../../i18n/language'
import type { Snapshot } from '../../shared/core/types'
import { PlayerTag } from './PlayerTag'

export const RoleBanner = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()
  const { role, partners, roster, alive, phase } = snapshot

  if (!role || (phase !== 'playing' && phase !== 'lobby')) return null

  return (
    <div className={`role-banner ${role}`}>
      {alive ? `${t.youAre} : ${t[role]}` : t.ghost}
      {partners.map((id) => (
        <span key={id}>
          {t.partners} : <PlayerTag player={roster.find((p) => p.id === id)} />
        </span>
      ))}
    </div>
  )
}
