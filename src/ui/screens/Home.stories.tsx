import type { Meta, StoryObj } from '@storybook/react-vite'
import { Home } from './Home'

const meta = {
  title: 'Screens/Home',
  component: Home,
  args: { onCreate: () => {}, onCreateReal: () => {}, onJoin: () => {}, onTutorial: () => {} },
} satisfies Meta<typeof Home>

export default meta

type Story = StoryObj<typeof meta>

export const Historical: Story = { args: { universe: 'historical' } }

export const ScienceFiction: Story = { args: { universe: 'science-fiction' } }

export const Horror: Story = { args: { universe: 'horror' } }
