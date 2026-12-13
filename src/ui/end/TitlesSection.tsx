import { useI18n } from '../../i18n/language'
import type { PlayerSummary } from '../../shared/core/types'
import { TITLES } from '../../shared/rules/titles'
import { Portrait } from '../common/Portrait'
import { TitleIcon } from './TitleIcon'

export const TitlesSection = ({ players }: { players: PlayerSummary[] }) => {
  const { t } = useI18n()
  const awarded = TITLES.map((title) => ({ title, winners: players.filter(({ titles }) => titles.includes(title)) })).filter(
    ({ winners }) => winners.length,
  )
  if (!awarded.length) return null

  return (
    <section className="titles">
      <h3>{t.titlesHeading}</h3>
      <ul>
        {awarded.map(({ title, winners }) => (
          <li key={title} className="title-card" data-title={title}>
            <strong className="title-name">
              <TitleIcon title={title} />
              {t.titles[title]}
            </strong>
            <span className="title-winners">
              {winners.map((player) => (
                <span key={player.id} className="title-winner">
                  <Portrait outfit={player.outfit} color={player.color} />
                  {player.name}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
