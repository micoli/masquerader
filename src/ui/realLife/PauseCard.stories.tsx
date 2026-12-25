import type { Meta, StoryObj } from '@storybook/react-vite'
import { PauseCard } from './PauseCard'
import './realLife.css'

const meta = {
  title: 'RealLife/PauseCard',
  component: PauseCard,
  args: { name: 'Emma' },
} satisfies Meta<typeof PauseCard>

export default meta

export const Default: StoryObj<typeof meta> = {}

export const Host: StoryObj<typeof meta> = { args: { onResume: () => {} } }
