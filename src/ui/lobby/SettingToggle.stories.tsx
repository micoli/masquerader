import type { Meta, StoryObj } from '@storybook/react-vite'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { SettingToggle } from './SettingToggle'

const meta = {
  title: 'Lobby/SettingToggle',
  component: SettingToggle,
  args: { label: 'Visual tasks', checked: true },
  decorators: [(Story) => <InLobbyPanel>{Story()}</InLobbyPanel>],
} satisfies Meta<typeof SettingToggle>

export default meta

type Story = StoryObj<typeof meta>

export const Editable: Story = { args: { onChange: () => {} } }

export const ReadOnly: Story = {}
