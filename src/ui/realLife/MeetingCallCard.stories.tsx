import type { Meta, StoryObj } from '@storybook/react-vite'
import { MeetingCallCard } from './MeetingCallCard'
import { realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/MeetingCallCard',
  component: MeetingCallCard,
  args: {
    call: { caller: 'p1', body: 'p2', room: 'Kitchen', arrived: 2, expected: 5, here: false },
    selfId: 'p1',
    onArrive: () => {},
    roster: realSnapshot().roster,
    seconds: 42,
  },
} satisfies Meta<typeof MeetingCallCard>

export default meta

export const Default: StoryObj<typeof meta> = {}
