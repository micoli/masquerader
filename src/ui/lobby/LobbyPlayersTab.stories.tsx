import type { Meta, StoryObj } from '@storybook/react-vite'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { snapshotOf } from '../stories/snapshot'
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

export const WithTutorial: Story = { args: { onTutorial: () => {} } }

export const Host: Story = {
  args: { controls: { start: () => {}, backToLobby: () => {}, addBot: () => {}, removeBot: () => {}, configure: () => {} } },
}
