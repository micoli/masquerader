import { useI18n } from '../../i18n/language'
import type { RealAction, RealSnapshot } from '../../shared/realLife/types'
import { RoleCard } from '../roles/RoleCard'
import { SabotagePanel } from './SabotagePanel'

interface Props {
  snapshot: RealSnapshot
  onAct: (action: RealAction) => void
}

// All that must stay hidden from the others: every player has one, whatever their team.
export const SecretCard = ({ snapshot: { own, roster, phase }, onAct }: Props) => {
  const { t } = useI18n()
  const nameOf = (id: string) => roster.find((player) => player.id === id)?.name ?? '?'

  if (!own) return <p>{t.waiting}</p>

  return (
    <>
      <p>
        {t.youAre} : <strong>{own.special ? t.roles[own.special].name : t[own.role]}</strong>
      </p>
      {own.partners.length > 0 && (
        <p>
          {t.partners} : <strong>{own.partners.map(nameOf).join(', ')}</strong>
        </p>
      )}
      {own.lover && <p>{t.loversWith(nameOf(own.lover))}</p>}
      {own.killCooldown !== null && <p>{own.killCooldown ? t.real.killIn(own.killCooldown) : t.real.killReady}</p>}
      {phase === 'playing' && own.sabotage && <SabotagePanel sabotage={own.sabotage} onAct={onAct} />}
      {own.special ? <RoleCard role={own.special} /> : <p className="setting-note">{t.sideGoals[own.role]}</p>}
    </>
  )
}
