import type { Meta, StoryObj } from '@storybook/react-vite'
import { RealNotice } from './RealNotice'
import './realLife.css'

const meta = {
  title: 'RealLife/RealNotice',
  component: RealNotice,
  args: { state: { snapshot: null, error: null } },
} satisfies Meta<typeof RealNotice>

export default meta

export const Default: StoryObj<typeof meta> = {}
