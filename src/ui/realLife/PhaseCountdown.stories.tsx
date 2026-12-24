import type { Meta, StoryObj } from '@storybook/react-vite'
import { PhaseCountdown } from './PhaseCountdown'
import './realLife.css'

const meta = {
  title: 'RealLife/PhaseCountdown',
  component: PhaseCountdown,
  args: { title: 'Scatter', help: 'Leave the room.', seconds: 24 },
} satisfies Meta<typeof PhaseCountdown>

export default meta

export const Default: StoryObj<typeof meta> = {}
