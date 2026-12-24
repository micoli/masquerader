import type { Meta, StoryObj } from '@storybook/react-vite'
import { RealTaskList } from './RealTaskList'
import { crewmate } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/RealTaskList',
  component: RealTaskList,
  args: { tasks: crewmate.tasks, progress: 0.4 },
} satisfies Meta<typeof RealTaskList>

export default meta

export const Default: StoryObj<typeof meta> = {}
