import type { Meta, StoryObj } from '@storybook/react-vite'
import { StationWindow } from './StationWindow'
import './realLife.css'

const meta = {
  title: 'RealLife/StationWindow',
  component: StationWindow,
  args: { open: { id: 'task-1', kind: 'levers', step: 0, practice: false }, onAct: () => {} },
} satisfies Meta<typeof StationWindow>

export default meta

export const Default: StoryObj<typeof meta> = {}
