import type { Meta, StoryObj } from '@storybook/react-vite'
import { RealBallot } from './RealBallot'
import { realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/RealBallot',
  component: RealBallot,
  args: { candidates: realSnapshot().roster, onVote: () => {} },
} satisfies Meta<typeof RealBallot>

export default meta

export const Default: StoryObj<typeof meta> = {}
