import type { HostControls } from '../../net/session'
import type { Action, Role, RoundSummary, Snapshot, Winner } from '../../shared/core/types'
import { sortRoster } from '../common/sortRoster'
import { EndFooter } from './EndFooter'
import { EndHeader } from './EndHeader'
import { SideTable } from './SideTable'
import { TitlesSection } from './TitlesSection'
import './EndScreen.css'

interface Props {
  snapshot: Snapshot
  winner: Winner
  summary: RoundSummary
  controls: HostControls | undefined
  onAct: (action: Action) => void
}

export const EndScreen = ({ snapshot, winner, summary, controls, onAct }: Props) => {
  const sides: Role[] = winner === 'impostor' ? ['impostor', 'crewmate'] : ['crewmate', 'impostor']
  const sorted = sortRoster(summary.players)
  const self = summary.players.find((player) => player.id === snapshot.selfId)
  const [first, second] = sides.map((role) => sorted.filter((player) => player.role === role))

  return (
    <div className="end">
      <EndHeader winner={winner} summary={summary} won={self?.won} />
      <div className="sides">
        <SideTable role={sides[0]} won={winner === sides[0]} players={first} everyone={sorted} selfId={snapshot.selfId} firstOrder={0} />
        <SideTable
          role={sides[1]}
          won={winner === sides[1]}
          players={second}
          everyone={sorted}
          selfId={snapshot.selfId}
          firstOrder={first.length}
        />
      </div>
      <TitlesSection players={sorted} />
      <EndFooter snapshot={snapshot} controls={controls} onAct={onAct} />
    </div>
  )
}
