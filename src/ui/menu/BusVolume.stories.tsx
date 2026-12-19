import type { Meta, StoryObj } from '@storybook/react-vite'
import { BusVolume } from './BusVolume'

const meta = { title: 'Menu/BusVolume', component: BusVolume, args: { bus: 'music', label: 'Music volume' } } satisfies Meta<
  typeof BusVolume
>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
