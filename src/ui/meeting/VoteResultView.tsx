import { useI18n } from '../../i18n/language'
import type { PlayerInfo, VoteResult } from '../../shared/core/types'
import { PlayerTag } from '../hud/PlayerTag'

interface Props {
  result: VoteResult
  roster: PlayerInfo[]
}

// Voters grouped by the player they named, null standing for skip; most voted first.
const groupByTarget = (votes: VoteResult['votes']) => {
  const groups = new Map<string | null, string[]>()
  Object.entries(votes).forEach(([voter, target]) => groups.set(target, [...(groups.get(target) ?? []), voter]))
  return [...groups].sort((a, b) => b[1].length - a[1].length)
}

export const VoteResultView = ({ result, roster }: Props) => {
  const { t } = useI18n()
  const find = (id: string) => roster.find((p) => p.id === id)
  const abstainers = roster.filter((player) => !player.dead && !player.waiting && !(player.id in result.votes))

  return (
    <div className="vote-result">
      {result.ejected && (
        <div className="ejection" aria-hidden>
          <PlayerTag player={find(result.ejected)} />
        </div>
      )}
      <strong>
        {result.ejected ? (
          <>
            <PlayerTag player={find(result.ejected)} /> {t.wasEjected}
            {result.role && ` ${t.was} : ${t[result.role]}.`}
          </>
        ) : (
          t.nobodyEjected
        )}
      </strong>
      {result.penitence && (
        <p className="penitence">
          {result.penitence.impostor ? t.penitence(find(result.penitence.impostor)?.name ?? '?') : t.penitenceNone}
        </p>
      )}
      <ul className="tally">
        {groupByTarget(result.votes).map(([target, voters]) => (
          <li key={target ?? ''} className={target !== null && target === result.ejected ? 'ejected' : undefined}>
            <span className="tally-target">{target ? <PlayerTag player={find(target)} /> : t.skip}</span>
            <b>{voters.length}</b>
            <span className="tally-voters">
              {voters.map((voter) => (
                <PlayerTag key={voter} player={find(voter)} />
              ))}
            </span>
          </li>
        ))}
      </ul>
      {abstainers.length > 0 && (
        <p className="abstainers">
          {t.noVote} :{' '}
          {abstainers.map((player) => (
            <PlayerTag key={player.id} player={player} />
          ))}
        </p>
      )}
    </div>
  )
}
