import type { Meta, StoryObj } from '@storybook/react-vite'
import { RealEndRow } from './RealEndRow'
import { OUTCOME } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/RealEndRow',
  component: RealEndRow,
  args: { player: OUTCOME.summary.players[1]!, killer: 'Emma' },
} satisfies Meta<typeof RealEndRow>

export default meta

export const Default: StoryObj<typeof meta> = {}
