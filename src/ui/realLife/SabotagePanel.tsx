import { useI18n } from '../../i18n/language'
import type { OwnView, RealAction, RealSabotage } from '../../shared/realLife/types'
import { SecretAction } from './SecretAction'

interface Props {
  sabotage: NonNullable<OwnView['sabotage']>
  onAct: (action: RealAction) => void
}

export const SabotagePanel = ({ sabotage: { ready, cooldown }, onAct }: Props) => {
  const { t } = useI18n()
  const labels: Record<RealSabotage, string> = { boiler: t.real.sabotageBoiler, communications: t.real.sabotageCommunications }

  if (cooldown) return <p>{t.real.sabotageIn(cooldown)}</p>

  return ready.map((kind) => <SecretAction key={kind} label={labels[kind]} onUse={() => onAct({ kind: 'sabotage', sabotage: kind })} />)
}
