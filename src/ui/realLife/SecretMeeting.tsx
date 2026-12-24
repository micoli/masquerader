import { useI18n } from '../../i18n/language'
import type { OwnView, RealAction, RealMeetingView, RealPlayerInfo } from '../../shared/realLife/types'
import { SecretBet } from './SecretBet'

interface Props {
  meeting: RealMeetingView
  own: OwnView
  roster: RealPlayerInfo[]
  candidates: RealPlayerInfo[]
  onAct: (action: RealAction) => void
}

// What a role adds to a meeting: around a real table, the other screens can be seen.
export const SecretMeeting = ({ meeting, own, roster, candidates, onAct }: Props) => {
  const { t } = useI18n()
  const { stage, ballots, bet, ownVote } = meeting
  const nameOf = (id: string) => roster.find((player) => player.id === id)?.name ?? '?'
  const canBet = own.special === 'gambler' && own.fate === 'alive' && stage === 'voting' && ownVote === undefined

  return (
    <>
      {!!own.power?.tally && <p>{t.betWins(own.power.tally)}</p>}
      {bet !== undefined && (
        <p>
          {t.betPlaced} : {bet ? nameOf(bet) : t.betNobody}
        </p>
      )}
      {canBet && bet === undefined && <SecretBet candidates={candidates} onAct={onAct} />}
      {ballots && (
        <section>
          <h3>{t.real.ballots}</h3>
          <ol>
            {Object.entries(ballots).map(([voter, target]) => (
              <li key={voter}>
                {nameOf(voter)} {t.ballotFor(target ? nameOf(target) : t.skip)}
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  )
}
