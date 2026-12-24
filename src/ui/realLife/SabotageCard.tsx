import { useI18n } from '../../i18n/language'
import type { SabotageView } from '../../shared/realLife/types'

interface Props {
  sabotage: SabotageView
}

export const SabotageCard = ({ sabotage: { kind, seconds, codes } }: Props) => {
  const { t } = useI18n()
  const boiler = kind === 'boiler'

  return (
    <section className="real-section real-alarm" role="alert">
      <h2>
        ⚠ {boiler ? t.real.boilerAlarm : t.real.communicationsAlarm}
        {seconds !== null && ` : ${seconds} s`}
      </h2>
      <p>{boiler ? t.real.boilerHelp : t.real.communicationsHelp}</p>
      <ul className="real-notes">
        {codes.map(({ use, room, scanned }) => (
          <li key={use}>
            {t.real.stationMarks[use]} : {room} {scanned && '✓'}
          </li>
        ))}
      </ul>
    </section>
  )
}
