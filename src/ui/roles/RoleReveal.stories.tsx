import type { Meta, StoryObj } from '@storybook/react-vite'
import { snapshotOf } from '../stories/snapshot'
import { RoleReveal } from './RoleReveal'

const meta = { title: 'Roles/RoleReveal', component: RoleReveal, args: { onClose: () => {} } } satisfies Meta<typeof RoleReveal>

export default meta

type Story = StoryObj<typeof meta>

export const Special: Story = { args: { snapshot: snapshotOf({ special: 'butler' }) } }
export const WithLover: Story = { args: { snapshot: snapshotOf({ special: 'gambler', lover: 'bot-2' }) } }
