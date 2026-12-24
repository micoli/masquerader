import type { Meta, StoryObj } from '@storybook/react-vite'
import { HouseRules } from './HouseRules'
import './realLife.css'

const meta = {
  title: 'RealLife/HouseRules',
  component: HouseRules,
  args: {},
} satisfies Meta<typeof HouseRules>

export default meta

export const Default: StoryObj<typeof meta> = {}
