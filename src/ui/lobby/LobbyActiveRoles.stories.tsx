import type { Meta, StoryObj } from '@storybook/react-vite'
import { DEFAULT_SETTINGS } from '../../shared/core/settings'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { LobbyActiveRoles } from './LobbyActiveRoles'

const meta = {
  title: 'Lobby/LobbyActiveRoles',
  component: LobbyActiveRoles,
  args: {
    settings: { ...DEFAULT_SETTINGS, roles: { ...DEFAULT_SETTINGS.roles, poisoner: 75 }, loversChance: 25 },
  },
  decorators: [(Story) => <InLobbyPanel>{Story()}</InLobbyPanel>],
} satisfies Meta<typeof LobbyActiveRoles>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
