import type { Meta, StoryObj } from '@storybook/react-vite'
import { InLobbyPanel } from '../stories/InLobbyPanel'
import { LobbyTutorialButtons } from './LobbyTutorialButtons'

const meta = {
  title: 'Lobby/LobbyTutorialButtons',
  component: LobbyTutorialButtons,
  args: { onStart: () => {} },
  decorators: [(Story) => <InLobbyPanel>{Story()}</InLobbyPanel>],
} satisfies Meta<typeof LobbyTutorialButtons>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Hidden: Story = {
  beforeEach: () => {
    localStorage.setItem('tutorialHidden', 'true')
    return () => localStorage.removeItem('tutorialHidden')
  },
}
