import type { Meta, StoryObj } from '@storybook/react-vite'
import { RoleCard } from './RoleCard'

const meta = { title: 'Roles/RoleCard', component: RoleCard } satisfies Meta<typeof RoleCard>

export default meta

type Story = StoryObj<typeof meta>

export const Crewmate: Story = { args: { role: 'fortuneTeller' } }
export const Impostor: Story = { args: { role: 'poisoner' } }
export const Neutral: Story = { args: { role: 'jester' } }
export const Lovers: Story = { args: { role: 'lovers' } }
