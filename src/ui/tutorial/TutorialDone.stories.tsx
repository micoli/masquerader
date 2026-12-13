import type { Meta, StoryObj } from '@storybook/react-vite'
import { TutorialDone } from './TutorialDone'

const meta = {
  title: 'Tutorial/TutorialDone',
  component: TutorialDone,
  args: { next: 'impostor', onNext: () => undefined, onReplay: () => undefined, onHome: () => undefined },
} satisfies Meta<typeof TutorialDone>

export default meta
type Story = StoryObj<typeof meta>

export const Next: Story = {}

export const Last: Story = { args: { next: null } }
