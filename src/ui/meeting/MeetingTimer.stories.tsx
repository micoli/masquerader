import type { Meta, StoryObj } from '@storybook/react-vite'
import { MeetingTimer } from './MeetingTimer'
import './MeetingPanel.css'

const meta = {
  title: 'Meeting/MeetingTimer',
  component: MeetingTimer,
  args: { stage: 'discussion', seconds: 30 },
  argTypes: { stage: { control: 'inline-radio', options: ['discussion', 'voting', 'result'] }, seconds: { control: 'number' } },
  decorators: [
    (Story) => (
      <div className="meeting" style={{ position: 'static', translate: 'none', display: 'flex', width: 'auto', margin: '2rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MeetingTimer>

export default meta
type Story = StoryObj<typeof meta>

export const Discussion: Story = {}

export const Voting: Story = { args: { stage: 'voting', seconds: 20 } }

export const Result: Story = { args: { stage: 'result', seconds: 8 } }

export const Urgent: Story = { args: { stage: 'voting', seconds: 4 } }
