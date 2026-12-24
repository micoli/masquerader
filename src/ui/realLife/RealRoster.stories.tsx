import type { Meta, StoryObj } from '@storybook/react-vite'
import { RealRoster } from './RealRoster'
import { realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/RealRoster',
  component: RealRoster,
  args: { snapshot: realSnapshot(), onRemove: () => {} },
} satisfies Meta<typeof RealRoster>

export default meta

export const Default: StoryObj<typeof meta> = {}
