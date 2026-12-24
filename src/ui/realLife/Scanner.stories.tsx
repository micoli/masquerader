import type { Meta, StoryObj } from '@storybook/react-vite'
import { Scanner } from './Scanner'
import './realLife.css'

const meta = {
  title: 'RealLife/Scanner',
  component: Scanner,
  args: { onRead: () => {}, onClose: () => {} },
} satisfies Meta<typeof Scanner>

export default meta

// Asks for the camera of the device.
export const Default: StoryObj<typeof meta> = {}
