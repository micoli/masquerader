import type { Meta, StoryObj } from '@storybook/react-vite'
import { RealTitles } from './RealTitles'
import { OUTCOME } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/RealTitles',
  component: RealTitles,
  args: { players: OUTCOME.summary.players },
} satisfies Meta<typeof RealTitles>

export default meta

export const Default: StoryObj<typeof meta> = {}
