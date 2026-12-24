import type { Meta, StoryObj } from '@storybook/react-vite'
import { SabotagePanel } from './SabotagePanel'
import './realLife.css'

const meta = {
  title: 'RealLife/SabotagePanel',
  component: SabotagePanel,
  args: { sabotage: { ready: ['boiler', 'communications'], cooldown: 0 }, onAct: () => {} },
} satisfies Meta<typeof SabotagePanel>

export default meta

export const Default: StoryObj<typeof meta> = {}
