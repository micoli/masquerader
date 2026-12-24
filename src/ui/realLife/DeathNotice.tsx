import { useI18n } from '../../i18n/language'
import type { Fate } from '../../shared/realLife/types'

interface Props {
  fate: Exclude<Fate, 'alive'>
}

export const DeathNotice = ({ fate }: Props) => {
  const { t } = useI18n()

  return (
    <section className="real-section real-death">
      <h2>👻 {fate === 'fallen' ? t.real.fallen : t.real.ghost}</h2>
      <p>{fate === 'fallen' ? t.real.fallenHelp : t.real.ghostHelp}</p>
    </section>
  )
}
