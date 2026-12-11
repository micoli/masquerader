import type { Meta, StoryObj } from '@storybook/react-vite'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { SettingChoice } from './SettingChoice'

const meta = {
  title: 'Lobby/SettingChoice',
  component: SettingChoice<number>,
  args: { label: 'Kill cooldown (s)', value: 30, choices: [10, 20, 30, 45, 60] },
  decorators: [(Story) => <InLobbyPanel>{Story()}</InLobbyPanel>],
} satisfies Meta<typeof SettingChoice<number>>

export default meta

type Story = StoryObj<typeof meta>

export const Editable: Story = { args: { onChange: () => {} } }

export const ReadOnly: Story = {}
