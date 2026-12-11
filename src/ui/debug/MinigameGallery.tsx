import { useState } from 'react'
import type { TaskKind } from '../../shared/core/types'
import { RepairModal } from '../tasks/RepairModal'
import { TaskModal } from '../tasks/TaskModal'

interface Entry {
  name: string
  kind: TaskKind | 'lights' | 'communications'
  step: number
}

export const MINIGAMES: Entry[] = [
  { name: 'wires', kind: 'wires', step: 0 },
  { name: 'swipe', kind: 'swipe', step: 0 },
  { name: 'keypad', kind: 'keypad', step: 0 },
  { name: 'targets', kind: 'targets', step: 0 },
  { name: 'transfer', kind: 'transfer', step: 0 },
  { name: 'mice', kind: 'mice', step: 0 },
  { name: 'cups', kind: 'cups', step: 0 },
  { name: 'piano', kind: 'piano', step: 0 },
  { name: 'champagne', kind: 'champagne', step: 0 },
  { name: 'masks', kind: 'masks', step: 0 },
  { name: 'candelabra', kind: 'candelabra', step: 0 },
  { name: 'delivery-take', kind: 'delivery', step: 0 },
  { name: 'delivery-deliver', kind: 'delivery', step: 1 },
  { name: 'lights', kind: 'lights', step: 0 },
  { name: 'communications', kind: 'communications', step: 0 },
]

export const MinigameGallery = ({ name }: { name: string }) => {
  const [round, setRound] = useState(0)
  const entry = MINIGAMES.find((candidate) => candidate.name === name) ?? MINIGAMES[0]
  const restart = () => setRound(round + 1)

  return (
    <main className="fullscreen minigame-gallery">
      <nav>
        {MINIGAMES.map((candidate) => (
          <a key={candidate.name} href={`?minigame=${candidate.name}`} aria-current={candidate === entry ? 'page' : undefined}>
            {candidate.name}
          </a>
        ))}
      </nav>
      <div className="minigame-stage">
        {entry.kind === 'lights' || entry.kind === 'communications' ? (
          <RepairModal key={`${entry.kind}-${round}`} kind={entry.kind} onDone={restart} onClose={restart} />
        ) : (
          <TaskModal
            key={round}
            task={{ id: entry.name, kind: entry.kind, step: entry.step, steps: 2, station: null }}
            onDone={restart}
            onClose={restart}
          />
        )}
      </div>
    </main>
  )
}
