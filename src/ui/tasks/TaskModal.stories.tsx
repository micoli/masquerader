import type { Meta, StoryObj } from '@storybook/react-vite'
import type { Universe } from '../../shared/building/buildingSchema'
import type { TaskKind } from '../../shared/core/types'
import { Restarting } from '../stories/Restarting'
import { RepairModal } from './RepairModal'
import { TaskModal } from './TaskModal'

const meta = { title: 'Tasks/Minigames' } satisfies Meta

export default meta

type Story = StoryObj

const task = (kind: TaskKind, step = 0, universe?: Universe): Story => ({
  render: () => (
    <Restarting>
      {(restart) => (
        <TaskModal task={{ id: kind, kind, step, steps: 2, station: null }} universe={universe} onDone={restart} onClose={restart} />
      )}
    </Restarting>
  ),
})

const repair = (kind: 'lights' | 'communications'): Story => ({
  render: () => <Restarting>{(restart) => <RepairModal kind={kind} onDone={restart} onClose={restart} />}</Restarting>,
})

export const Wires = task('wires')
export const Swipe = task('swipe')
export const Keypad = task('keypad')
export const Targets = task('targets')
export const Transfer = task('transfer')
export const Mice = task('mice')
export const Cups = task('cups')
export const Piano = task('piano')
export const Champagne = task('champagne')
export const Masks = task('masks')
export const Candelabra = task('candelabra')
export const DeliveryTake = task('delivery', 0)
export const DeliveryDeliver = task('delivery', 1)
export const Oscilloscope = task('oscilloscope')
export const Books = task('books')
export const Laser = task('laser')
export const Rings = task('rings')
export const Morse = task('morse')
export const Vials = task('vials')
export const Codex = task('codex')
export const Robot = task('robot')
export const Levers = task('levers')
export const Lights = repair('lights')
export const Communications = repair('communications')
export const WiresScienceFiction = task('wires', 0, 'science-fiction')
export const WiresHorror = task('wires', 0, 'horror')
export const TargetsScienceFiction = task('targets', 0, 'science-fiction')
export const CupsScienceFiction = task('cups', 0, 'science-fiction')
