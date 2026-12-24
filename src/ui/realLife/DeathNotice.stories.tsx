import type { Meta, StoryObj } from '@storybook/react-vite'
import { DeathNotice } from './DeathNotice'
import './realLife.css'

const meta = {
  title: 'RealLife/DeathNotice',
  component: DeathNotice,
  args: { fate: 'fallen' },
} satisfies Meta<typeof DeathNotice>

export default meta

export const Default: StoryObj<typeof meta> = {}

export const Ghost: StoryObj<typeof meta> = { args: { fate: 'ghost' } }
