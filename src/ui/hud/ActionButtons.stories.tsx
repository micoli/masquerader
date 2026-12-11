import type { Meta, StoryObj } from '@storybook/react-vite'
import { snapshotOf } from '../stories/snapshot'
import { ActionButtons } from './ActionButtons'

const snapshot = snapshotOf()

const meta = {
  title: 'HUD/ActionButtons',
  component: ActionButtons,
  args: { active: true, onAct: () => {}, onUse: () => {} },
} satisfies Meta<typeof ActionButtons>

export default meta

type Story = StoryObj<typeof meta>

export const Crewmate: Story = {
  args: { snapshot: { ...snapshot, actions: { ...snapshot.actions, use: 'a', report: true, emergency: true } } },
}

export const Impostor: Story = {
  args: { snapshot: { ...snapshot, role: 'impostor', actions: { ...snapshot.actions, kill: 'bot-1', vent: true, sabotage: true } } },
}

export const KillOnCooldown: Story = {
  args: { snapshot: { ...snapshot, role: 'impostor', actions: { ...snapshot.actions, kill: 'bot-1', killCooldown: 12 } } },
}
