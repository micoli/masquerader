import { useI18n } from '../../i18n/language'

interface Props {
  step: number
  onDone: () => void
}

export const DeliveryGame = ({ step, onDone }: Props) => {
  const { t } = useI18n()

  return <button onClick={onDone}>{step === 0 ? t.take : t.deliver}</button>
}
