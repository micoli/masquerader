import type { Meta, StoryObj } from '@storybook/react-vite'
import { CameraNotice } from './CameraNotice'
import './realLife.css'

const meta = {
  title: 'RealLife/CameraNotice',
  component: CameraNotice,
  args: { failure: 'denied' },
} satisfies Meta<typeof CameraNotice>

export default meta

export const Default: StoryObj<typeof meta> = {}
