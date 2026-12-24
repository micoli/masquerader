import { useI18n } from '../../i18n/language'
import type { Role } from '../../shared/core/types'
import type { RealSnapshot } from '../../shared/realLife/types'
import { formatDuration } from '../end/stats'
import { RealEndRow } from './RealEndRow'
import { RealTitles } from './RealTitles'

interface Props {
  outcome: NonNullable<RealSnapshot['outcome']>
  selfId: string
  room: string | null
}

const SIDES: Role[] = ['crewmate', 'impostor']

export const RealEnd = ({ outcome: { winner, summary }, selfId, room }: Props) => {
  const { t } = useI18n()
  const { cause, duration, players } = summary
  const self = players.find(({ id }) => id === selfId)
  const heading = { crewmate: t.crewWins, impostor: t.impostorsWin, jester: t.jesterWins, nobody: t.nobodyWins }[winner]

  return (
    <>
      <section className="real-countdown">
        {self && <strong className="real-outcome">{self.won ? t.victory : t.defeat}</strong>}
        <h2>{heading}</h2>
        <p>
          {cause === 'tasks' ? t.real.allTasksDone : t.victoryCauses[cause]} · {formatDuration(duration)}
        </p>
        {room && <p>{t.real.endHelp(room)}</p>}
      </section>
      {SIDES.map((side) => (
        <section key={side} className="real-section">
          <h3>{side === 'crewmate' ? t.crewmates : t.impostors}</h3>
          <ul className="real-roster">
            {players
              .filter(({ role }) => role === side)
              .map((player) => (
                <RealEndRow key={player.id} player={player} killer={players.find(({ id }) => id === player.killer)?.name} />
              ))}
          </ul>
        </section>
      ))}
      <RealTitles players={players} />
    </>
  )
}
