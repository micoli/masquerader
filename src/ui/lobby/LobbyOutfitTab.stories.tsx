import type { Meta, StoryObj } from '@storybook/react-vite'
import { snapshotOf } from '../stories/snapshot'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { LobbyOutfitTab } from './LobbyOutfitTab'

const meta = {
  title: 'Lobby/LobbyOutfitTab',
  component: LobbyOutfitTab,
  args: { snapshot: snapshotOf({ phase: 'lobby', role: null }), onAct: () => {} },
  decorators: [(Story) => <InLobbyPanel>{Story()}</InLobbyPanel>],
} satisfies Meta<typeof LobbyOutfitTab>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
