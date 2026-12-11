import type { Meta, StoryObj } from '@storybook/react-vite'
import { snapshotOf } from '../stories/snapshot'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { LobbyGameTab } from './LobbyGameTab'

const meta = {
  title: 'Lobby/LobbyGameTab',
  component: LobbyGameTab,
  args: { snapshot: snapshotOf({ phase: 'lobby', role: null }), onAct: () => {} },
  decorators: [(Story) => <InLobbyPanel>{Story()}</InLobbyPanel>],
} satisfies Meta<typeof LobbyGameTab>

export default meta

type Story = StoryObj<typeof meta>

export const Guest: Story = {}

export const Host: Story = {
  args: { controls: { start: () => {}, backToLobby: () => {}, addBot: () => {}, removeBot: () => {}, configure: () => {} } },
}
