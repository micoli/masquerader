import type { Meta, StoryObj } from '@storybook/react-vite'
import { COLORS } from '../../shared/core/identity'
import { player } from '../stories/players'
import { snapshotOf } from '../stories/snapshot'
import { Roster } from './Roster'

const base = snapshotOf()

const meta = { title: 'HUD/Roster', component: Roster, args: { onRename: () => {} } } satisfies Meta<typeof Roster>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = { args: { snapshot: base } }

export const WithDeadAndAway: Story = {
  args: {
    snapshot: {
      ...base,
      roster: [...base.roster.slice(0, 4), player('bot-9', 'Away', COLORS[3], false), player('bot-8', 'Dead', COLORS[4], true)].map(
        (entry) => (entry.id === 'bot-9' ? { ...entry, connected: false } : entry),
      ),
    },
  },
}
