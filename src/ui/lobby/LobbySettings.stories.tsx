import type { Meta, StoryObj } from '@storybook/react-vite'
import { DEFAULT_SETTINGS } from '../../shared/core/settings'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { LobbySettings } from './LobbySettings'

const meta = {
  title: 'Lobby/LobbySettings',
  component: LobbySettings,
  args: { settings: DEFAULT_SETTINGS },
  decorators: [(Story) => <InLobbyPanel>{Story()}</InLobbyPanel>],
} satisfies Meta<typeof LobbySettings>

export default meta

type Story = StoryObj<typeof meta>

export const Host: Story = { args: { onChange: () => {} } }

export const Guest: Story = {}
