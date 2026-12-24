import { useI18n } from '../../i18n/language'
import type { PlayerSummary } from '../../shared/core/types'
import { TitleIcon } from '../end/TitleIcon'

interface Props {
  players: PlayerSummary[]
}

export const RealTitles = ({ players }: Props) => {
  const { t } = useI18n()
  const titles = [...new Set(players.flatMap((player) => player.titles))]

  if (!titles.length) return null

  return (
    <section className="real-section">
      <h3>{t.titlesHeading}</h3>
      <ul className="real-tasks">
        {titles.map((title) => (
          <li key={title}>
            <TitleIcon title={title} />
            <span>
              {t.titles[title]}
              <small>
                {players
                  .filter((player) => player.titles.includes(title))
                  .map(({ name }) => name)
                  .join(', ')}
              </small>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
