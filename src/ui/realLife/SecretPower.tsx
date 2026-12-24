import { useI18n } from '../../i18n/language'
import type { RealAction, RealPlayerInfo, RealPowerView } from '../../shared/realLife/types'
import type { SpecialRole } from '../../shared/roles/roles'
import { SecretAction } from './SecretAction'

interface Props {
  role: SpecialRole
  power: RealPowerView
  candidates: RealPlayerInfo[]
  onAct: (action: RealAction) => void
}

export const SecretPower = ({ role, power: { byScan, ready, armed, cooldown, wait }, candidates, onAct }: Props) => {
  const { t } = useI18n()
  const name = t.roles[role].action

  if (cooldown) return <p>{t.real.powerIn(name, cooldown)}</p>
  if (wait) return <p>{t.real.powerWait(name, wait === 'meeting' ? t.powerAfterMeeting : t.powerSpent)}</p>
  if (!ready) return null

  return (
    <section>
      <small>{t.real.secretHint}</small>
      {byScan ? (
        <SecretAction label={armed ? t.real.disarm(name) : t.real.arm(name)} onUse={() => onAct({ kind: 'arm' })} />
      ) : (
        <>
          <p>{t.real.choose(name)}</p>
          {candidates.map(({ id, name: label }) => (
            <SecretAction key={id} label={label} onUse={() => onAct({ kind: 'power', target: id })} />
          ))}
        </>
      )}
    </section>
  )
}
