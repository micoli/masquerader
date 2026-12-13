import type { Meta, StoryObj } from '@storybook/react-vite'
import { TutorialSection } from './TutorialSection'

const meta = {
  title: 'Tutorial/TutorialSection',
  component: TutorialSection,
  args: { done: [], onStart: () => undefined, onHide: () => undefined },
} satisfies Meta<typeof TutorialSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OneLessonDone: Story = { args: { done: ['crew'] } }
