import { useI18n } from '../../i18n/language'
import type { PlayerInfo, VoteResult } from '../../shared/core/types'
import { PlayerTag } from '../hud/PlayerTag'

interface Props {
  result: VoteResult
  roster: PlayerInfo[]
}

export const VoteResultView = ({ result, roster }: Props) => {
  const { t } = useI18n()
  const find = (id: string) => roster.find((p) => p.id === id)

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
      <ul>
        {Object.entries(result.votes).map(([voter, target]) => (
          <li key={voter}>
            <PlayerTag player={find(voter)} /> → {target ? <PlayerTag player={find(target)} /> : t.skip}
          </li>
        ))}
      </ul>
    </div>
  )
}
