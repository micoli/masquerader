import type { Meta, StoryObj } from '@storybook/react-vite'
import { snapshotOf } from '../stories/snapshot'
import { TaskList } from './TaskList'

const meta = { title: 'HUD/TaskList', component: TaskList, args: { onAct: () => {} } } satisfies Meta<typeof TaskList>

export default meta

type Story = StoryObj<typeof meta>

const station = { room: 'kitchen', x: 0, y: 0 }

export const Crewmate: Story = {
  args: {
    snapshot: snapshotOf({
      tasks: [
        { id: 'a', kind: 'wires', step: 0, steps: 1, station },
        { id: 'b', kind: 'delivery', step: 1, steps: 2, station: { ...station, room: 'library' } },
        { id: 'c', kind: 'keypad', step: 1, steps: 1, station: null },
      ],
    }),
  },
}

export const CommunicationsJammed: Story = {
  args: { snapshot: snapshotOf({ sabotage: { kind: 'communications', seconds: 30, stations: [] } }) },
}

export const Impostor: Story = {
  args: {
    snapshot: snapshotOf({
      role: 'impostor',
      tasks: [{ id: 'a', kind: 'wires', step: 0, steps: 1, station }],
    }),
  },
}
