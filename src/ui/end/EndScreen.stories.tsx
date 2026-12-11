import type { Meta, StoryObj } from '@storybook/react-vite'
import { EndScenario, type Scenario } from '../stories/EndScenario'

const SCENARIOS: Scenario[] = ['tasks', 'ejection', 'desertion', 'parity', 'boiler', 'impostor']

const meta = {
  title: 'End/EndScreen',
  component: EndScenario,
  args: { host: true },
  argTypes: { scenario: { control: 'select', options: SCENARIOS } },
} satisfies Meta<typeof EndScenario>

export default meta

type Story = StoryObj<typeof meta>

export const Tasks: Story = { args: { scenario: 'tasks' } }
export const Ejection: Story = { args: { scenario: 'ejection' } }
export const Desertion: Story = { args: { scenario: 'desertion' } }
export const Parity: Story = { args: { scenario: 'parity' } }
export const Boiler: Story = { args: { scenario: 'boiler' } }
export const PlayedAsImpostor: Story = { args: { scenario: 'impostor' } }
export const AsGuest: Story = { args: { scenario: 'tasks', host: false } }
