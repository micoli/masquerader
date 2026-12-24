import { useI18n } from '../../i18n/language'

interface Props {
  failure: 'denied' | 'missing'
}

export const CameraNotice = ({ failure }: Props) => {
  const { t } = useI18n()

  return <p className="real-warning">{failure === 'denied' ? t.real.cameraDenied : t.real.cameraMissing}</p>
}
