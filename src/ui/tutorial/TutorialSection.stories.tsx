import type { Meta, StoryObj } from '@storybook/react-vite'
import { TutorialSection } from './TutorialSection'

const meta = {
  title: 'Tutorial/TutorialSection',
  component: TutorialSection,
  args: { offered: true, done: [], onStart: () => undefined, onSkip: () => undefined, onHide: () => undefined },
} satisfies Meta<typeof TutorialSection>

export default meta
type Story = StoryObj<typeof meta>

export const FirstVisit: Story = {}

export const Skipped: Story = { args: { offered: false } }

export const OneLessonDone: Story = { args: { offered: false, done: ['crew'] } }
