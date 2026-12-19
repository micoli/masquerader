import type { Meta, StoryObj } from '@storybook/react-vite'
import { TerrorGauge } from './TerrorGauge'

const meta = { title: 'HUD/TerrorGauge', component: TerrorGauge } satisfies Meta<typeof TerrorGauge>

export default meta

type Story = StoryObj<typeof meta>

export const Calm: Story = { args: { terror: 12 } }
export const Rising: Story = { args: { terror: 66 } }
export const AboutToWake: Story = { args: { terror: 96 } }
export const Hidden: Story = { args: { terror: null } }
