import type { Meta, StoryObj } from '@storybook/react-vite'
import { BackToLobbyButton } from './BackToLobbyButton'

const meta = {
  title: 'Lobby/BackToLobbyButton',
  component: BackToLobbyButton,
  args: { message: 'Bring every player back to the lobby?', onBack: () => {} },
} satisfies Meta<typeof BackToLobbyButton>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Primary: Story = { args: { className: 'primary' } }
