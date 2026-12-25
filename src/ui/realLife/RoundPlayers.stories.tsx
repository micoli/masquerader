import type { Meta, StoryObj } from '@storybook/react-vite'
import { RoundPlayers } from './RoundPlayers'
import { realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/RoundPlayers',
  component: RoundPlayers,
  args: { snapshot: realSnapshot({ phase: 'playing' }), onRemove: () => {} },
} satisfies Meta<typeof RoundPlayers>

export default meta

export const Default: StoryObj<typeof meta> = {}
