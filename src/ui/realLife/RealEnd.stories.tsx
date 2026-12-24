import type { Meta, StoryObj } from '@storybook/react-vite'
import { RealEnd } from './RealEnd'
import { OUTCOME } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/RealEnd',
  component: RealEnd,
  args: { outcome: OUTCOME, selfId: 'p0', room: 'Living room' },
} satisfies Meta<typeof RealEnd>

export default meta

export const Default: StoryObj<typeof meta> = {}
