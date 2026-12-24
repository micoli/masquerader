import type { Meta, StoryObj } from '@storybook/react-vite'
import { SecretMeeting } from './SecretMeeting'
import { crewmate, meeting, realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/SecretMeeting',
  component: SecretMeeting,
  args: {
    meeting: { ...meeting(), stage: 'voting', ballots: { p1: 'p2', p2: null } },
    own: { ...crewmate, special: 'archivist' },
    roster: realSnapshot({ phase: 'playing' }).roster,
    candidates: realSnapshot({ phase: 'playing' }).roster,
    onAct: () => {},
  },
} satisfies Meta<typeof SecretMeeting>

export default meta

export const Default: StoryObj<typeof meta> = {}
