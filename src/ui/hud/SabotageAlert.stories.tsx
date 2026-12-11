import type { Meta, StoryObj } from '@storybook/react-vite'
import { SabotageAlert } from './SabotageAlert'

const meta = { title: 'HUD/SabotageAlert', component: SabotageAlert } satisfies Meta<typeof SabotageAlert>

export default meta

type Story = StoryObj<typeof meta>

export const Lights: Story = { args: { sabotage: { kind: 'lights', seconds: null, stations: [] } } }
export const Boiler: Story = { args: { sabotage: { kind: 'boiler', seconds: 40, stations: [] } } }
export const Communications: Story = { args: { sabotage: { kind: 'communications', seconds: null, stations: [] } } }
