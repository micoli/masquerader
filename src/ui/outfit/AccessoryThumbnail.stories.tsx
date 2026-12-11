import type { Meta, StoryObj } from '@storybook/react-vite'
import { COLORS } from '../../shared/core/identity'
import { TINTS } from '../../shared/core/outfit'
import { AccessoryThumbnail } from './AccessoryThumbnail'

const meta = {
  title: 'Outfit/AccessoryThumbnail',
  component: AccessoryThumbnail,
  args: { accessory: 'hat-tricorn', colour: COLORS[2], tint: Object.values(TINTS)[1], name: 'Tricorn' },
  decorators: [(Story) => <div style={{ width: '8rem', height: '8rem' }}>{Story()}</div>],
} satisfies Meta<typeof AccessoryThumbnail>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
