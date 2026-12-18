import { useI18n } from '../../i18n/language'
import type { Universe } from '../../shared/building/buildingSchema'

interface Props {
  universe: Universe
}

export const UniverseBadge = ({ universe }: Props) => {
  const { t } = useI18n()

  return <small className="universe">{t.universes[universe]}</small>
}
