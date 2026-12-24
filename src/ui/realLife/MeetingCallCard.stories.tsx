import type { Meta, StoryObj } from '@storybook/react-vite'
import { MeetingCallCard } from './MeetingCallCard'
import { realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/MeetingCallCard',
  component: MeetingCallCard,
  args: {
    call: { caller: 'p1', body: 'p2', arrived: 2, expected: 5, here: false },
    room: 'Kitchen',
    selfId: 'p1',
    onArrive: () => {},
    roster: realSnapshot().roster,
    seconds: 42,
  },
} satisfies Meta<typeof MeetingCallCard>

export default meta

export const Default: StoryObj<typeof meta> = {}
