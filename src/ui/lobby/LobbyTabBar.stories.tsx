import type { Meta, StoryObj } from '@storybook/react-vite'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { LobbyTabBar } from './LobbyTabBar'

const meta = {
  title: 'Lobby/LobbyTabBar',
  component: LobbyTabBar,
  args: { current: 'players', onSelect: () => {} },
  decorators: [(Story) => <InLobbyPanel>{Story()}</InLobbyPanel>],
} satisfies Meta<typeof LobbyTabBar>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const VoteAlert: Story = { args: { alert: 'game' } }
