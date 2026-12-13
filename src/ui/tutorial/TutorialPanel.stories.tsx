import type { Meta, StoryObj } from '@storybook/react-vite'
import { TutorialPanel } from './TutorialPanel'

const meta = { title: 'Tutorial/TutorialPanel', component: TutorialPanel, args: { onLeave: () => undefined } } satisfies Meta<
  typeof TutorialPanel
>

export default meta
type Story = StoryObj<typeof meta>

export const Task: Story = { args: { view: { lesson: 'crew', step: 'task', index: 1, steps: 8, goal: { x: 3, y: 4 }, complete: false } } }

export const Report: Story = { args: { view: { lesson: 'crew', step: 'report', index: 5, steps: 8, goal: null, complete: false } } }

export const Kill: Story = { args: { view: { lesson: 'impostor', step: 'kill', index: 3, steps: 6, goal: null, complete: false } } }
