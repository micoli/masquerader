import { useI18n } from '../../i18n/language'
import type { RealAction, RealSnapshot } from '../../shared/realLife/types'
import { NoteLine } from '../hud/NoteLine'
import { RoleCard } from '../roles/RoleCard'
import { SabotagePanel } from './SabotagePanel'
import { SecretMeeting } from './SecretMeeting'
import { SecretPower } from './SecretPower'

interface Props {
  snapshot: RealSnapshot
  onAct: (action: RealAction) => void
}

// All that must stay hidden from the others: every player has one, whatever their team.
export const SecretCard = ({ snapshot: { own, roster, phase, meeting, selfId }, onAct }: Props) => {
  const { t } = useI18n()
  const nameOf = (id: string) => roster.find((player) => player.id === id)?.name ?? '?'

  const others = roster.filter(({ id, dead, waiting }) => id !== selfId && !dead && !waiting)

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
      {phase === 'playing' && own.special && own.power && own.power.tally === null && (
        <SecretPower role={own.special} power={own.power} candidates={others} onAct={onAct} />
      )}
      {meeting && <SecretMeeting meeting={meeting} own={own} roster={roster} candidates={others} onAct={onAct} />}
      {own.notes.length > 0 && (
        <section>
          <h3>{t.notebook}</h3>
          <ol>
            {own.notes.map((note, index) => (
              <NoteLine key={index} note={note} roster={roster} />
            ))}
          </ol>
        </section>
      )}
      {own.special ? (
        <RoleCard role={own.special} overrides={t.real.roleTexts[own.special]} />
      ) : (
        <p className="setting-note">{t.sideGoals[own.role]}</p>
      )}
    </>
  )
}
