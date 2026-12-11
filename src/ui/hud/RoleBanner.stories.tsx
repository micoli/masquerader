import type { Meta, StoryObj } from '@storybook/react-vite'
import { snapshotOf } from '../stories/snapshot'
import { RoleBanner } from './RoleBanner'

const meta = { title: 'HUD/RoleBanner', component: RoleBanner } satisfies Meta<typeof RoleBanner>

export default meta

type Story = StoryObj<typeof meta>

export const Crewmate: Story = { args: { snapshot: snapshotOf() } }
export const Impostor: Story = { args: { snapshot: snapshotOf({ role: 'impostor', partners: ['bot-2'] }) } }
export const Ghost: Story = { args: { snapshot: snapshotOf({ alive: false }) } }
