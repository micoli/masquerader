import type { Meta, StoryObj } from '@storybook/react-vite'
import { snapshotOf } from '../stories/snapshot'
import { LobbyPanel } from './LobbyPanel'

const snapshot = snapshotOf({ phase: 'lobby', role: null })
const controls = { start: () => {}, backToLobby: () => {}, addBot: () => {}, removeBot: () => {}, configure: () => {} }

const meta = {
  title: 'Lobby/LobbyPanel',
  component: LobbyPanel,
  args: { snapshot, onAct: () => {}, onRename: () => {} },
} satisfies Meta<typeof LobbyPanel>

export default meta

type Story = StoryObj<typeof meta>

export const Guest: Story = {}

export const Host: Story = { args: { controls } }

export const GuestGame: Story = { args: { initialTab: 'game' } }

export const HostGame: Story = { args: { controls, initialTab: 'game' } }

export const Outfit: Story = { args: { initialTab: 'outfit' } }

export const Preferences: Story = { args: { initialTab: 'preferences' } }

export const BuildingVote: Story = {
  args: {
    snapshot: { ...snapshot, buildingVote: { proposer: 'bot-1', building: 'station', agree: 2, against: 1, seconds: 12, ownVote: null } },
  },
}
