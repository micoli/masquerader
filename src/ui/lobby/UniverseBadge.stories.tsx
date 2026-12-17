import type { Meta, StoryObj } from '@storybook/react-vite'
import { UniverseBadge } from './UniverseBadge'

const meta = {
  title: 'Lobby/UniverseBadge',
  component: UniverseBadge,
  args: { universe: 'historical' },
} satisfies Meta<typeof UniverseBadge>

export default meta

type Story = StoryObj<typeof meta>

export const Historical: Story = {}

export const ScienceFiction: Story = { args: { universe: 'science-fiction' } }

export const Horror: Story = { args: { universe: 'horror' } }
