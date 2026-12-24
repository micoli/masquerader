import type { Meta, StoryObj } from '@storybook/react-vite'
import { RealMeeting } from './RealMeeting'
import { meeting, realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/RealMeeting',
  component: RealMeeting,
  args: { meeting: meeting(), roster: realSnapshot().roster, selfId: 'p0', canVote: true, onAct: () => {} },
} satisfies Meta<typeof RealMeeting>

export default meta

export const Default: StoryObj<typeof meta> = {}

export const Discussion: StoryObj<typeof meta> = { args: { meeting: meeting({ stage: 'discussion' }) } }

export const Result: StoryObj<typeof meta> = {
  args: { meeting: meeting({ stage: 'result', result: { votes: { p0: 'p2', p1: 'p2', p4: null }, ejected: 'p2', role: 'crewmate' } }) },
}
