import type { Meta, StoryObj } from '@storybook/react-vite'
import { snapshotOf } from '../stories/snapshot'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { LobbyPlayersTab } from './LobbyPlayersTab'

const meta = {
  title: 'Lobby/LobbyPlayersTab',
  component: LobbyPlayersTab,
  args: { snapshot: snapshotOf({ phase: 'lobby', role: null }), onAct: () => {}, onRename: () => {} },
  decorators: [(Story) => <InLobbyPanel>{Story()}</InLobbyPanel>],
} satisfies Meta<typeof LobbyPlayersTab>

export default meta

type Story = StoryObj<typeof meta>

export const Guest: Story = {}

export const Host: Story = {
  args: { controls: { start: () => {}, backToLobby: () => {}, addBot: () => {}, removeBot: () => {}, configure: () => {} } },
}
