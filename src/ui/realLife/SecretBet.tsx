import { useI18n } from '../../i18n/language'
import type { RealAction, RealPlayerInfo } from '../../shared/realLife/types'
import { SecretAction } from './SecretAction'

interface Props {
  candidates: RealPlayerInfo[]
  onAct: (action: RealAction) => void
}

export const SecretBet = ({ candidates, onAct }: Props) => {
  const { t } = useI18n()

  return (
    <section>
      <p>{t.real.betHelp}</p>
      <small>{t.real.secretHint}</small>
      {candidates.map(({ id, name }) => (
        <SecretAction key={id} label={name} onUse={() => onAct({ kind: 'bet', target: id })} />
      ))}
      <SecretAction label={t.betNobody} onUse={() => onAct({ kind: 'bet', target: null })} />
    </section>
  )
}
