import type { Meta, StoryObj } from '@storybook/react-vite'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { PreferencesTab } from './PreferencesTab'

const meta = {
  title: 'Lobby/PreferencesTab',
  component: PreferencesTab,
  decorators: [(Story) => <InLobbyPanel>{Story()}</InLobbyPanel>],
} satisfies Meta<typeof PreferencesTab>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
