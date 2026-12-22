import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SurveillanceWindow } from './SurveillanceWindow'

const meta = {
  title: 'Surveillance/SurveillanceWindow',
  component: SurveillanceWindow,
  args: { room: 'library', position: 2, count: 5, onStep: fn(), onClose: fn() },
} satisfies Meta<typeof SurveillanceWindow>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Scrambled: Story = { args: { scrambled: true } }
