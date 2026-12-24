import type { Meta, StoryObj } from '@storybook/react-vite'
import { ScanMessage } from './ScanMessage'
import './realLife.css'

const meta = {
  title: 'RealLife/ScanMessage',
  component: ScanMessage,
  args: { status: { kind: 'nothing' } },
} satisfies Meta<typeof ScanMessage>

export default meta

export const Default: StoryObj<typeof meta> = {}
