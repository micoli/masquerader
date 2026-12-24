import type { Meta, StoryObj } from '@storybook/react-vite'
import { HoldPanel } from './HoldPanel'
import './realLife.css'

const meta = {
  title: 'RealLife/HoldPanel',
  component: HoldPanel,
  args: { children: 'Only while held' },
} satisfies Meta<typeof HoldPanel>

export default meta

export const Default: StoryObj<typeof meta> = {}
