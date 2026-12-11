import type { Meta, StoryObj } from '@storybook/react-vite'
import { snapshotOf } from '../stories/snapshot'
import { LobbyPanel } from './LobbyPanel'

const snapshot = snapshotOf({ phase: 'lobby', role: null })

const meta = {
  title: 'Lobby/LobbyPanel',
  component: LobbyPanel,
  args: { snapshot, onAct: () => {}, onRename: () => {} },
} satisfies Meta<typeof LobbyPanel>

export default meta

type Story = StoryObj<typeof meta>

export const Guest: Story = {}

export const Host: Story = {
  args: { controls: { start: () => {}, backToLobby: () => {}, addBot: () => {}, removeBot: () => {}, configure: () => {} } },
}
