import { useI18n } from '../../i18n/language'
import type { Action, BuildingVoteView, Snapshot } from '../../shared/core/types'

interface Props {
  snapshot: Snapshot
  vote: BuildingVoteView
  onAct: (action: Action) => void
}

export const BuildingVotePanel = ({ snapshot, vote, onAct }: Props) => {
  const { t } = useI18n()
  const proposer = snapshot.roster.find((p) => p.id === vote.proposer)
  const voting = snapshot.roster.some((p) => p.id === snapshot.selfId && !p.bot && !p.waiting)

  return (
    <div className="building voting">
      <span>{t.buildingProposal(proposer?.name ?? '?', t.buildings[vote.building] ?? vote.building)}</span>
      <small>
        {t.buildingTally(vote.agree, vote.against)} · {vote.seconds}s
      </small>
      {voting && (
        <>
          <button className={vote.ownVote === true ? 'primary' : undefined} onClick={() => onAct({ kind: 'voteBuilding', agree: true })}>
            {t.buildingAgree}
          </button>
          <button className={vote.ownVote === false ? 'primary' : undefined} onClick={() => onAct({ kind: 'voteBuilding', agree: false })}>
            {t.buildingRefuse}
          </button>
        </>
      )}
    </div>
  )
}
