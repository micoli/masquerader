import type { Meta, StoryObj } from '@storybook/react-vite'
import { SecretBet } from './SecretBet'
import { realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/SecretBet',
  component: SecretBet,
  args: { candidates: realSnapshot({ phase: 'playing' }).roster, onAct: () => {} },
} satisfies Meta<typeof SecretBet>

export default meta

export const Default: StoryObj<typeof meta> = {}
