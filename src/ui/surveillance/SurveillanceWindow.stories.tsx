import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SurveillanceWindow } from './SurveillanceWindow'

const meta = {
  title: 'Surveillance/SurveillanceWindow',
  component: SurveillanceWindow,
  args: {
    universe: 'historical',
    children: <div style={{ height: '100%', background: 'linear-gradient(120deg, #c33, #fc6, #39c, #fff)' }} />,
    room: 'library',
    position: 2,
    count: 5,
    onStep: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof SurveillanceWindow>

export default meta

type Story = StoryObj<typeof meta>

export const Historical: Story = {}
export const ScienceFiction: Story = { args: { universe: 'science-fiction' } }
export const Horror: Story = { args: { universe: 'horror' } }
export const Scrambled: Story = { args: { scrambled: true } }
export const TrueColours: Story = { args: { universe: 'horror', trueColours: true } }
