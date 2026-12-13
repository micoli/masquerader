import type { Meta, StoryObj } from '@storybook/react-vite'
import { COLORS } from '../../shared/core/identity'
import { HATS, MASKS, TINTS } from '../../shared/core/outfit'
import { AccessoryPicker } from './AccessoryPicker'

const meta = {
  title: 'Outfit/AccessoryPicker',
  component: AccessoryPicker,
  args: {
    title: 'Mask',
    kind: 'mask',
    options: MASKS,
    names: Object.fromEntries(MASKS.map((id) => [id, id])),
    value: 'domino',
    colour: COLORS[0],
    tint: Object.values(TINTS)[0],
    onChange: () => {},
  },
  decorators: [
    (Story) => (
      <div className="outfit-panel" style={{ width: '20rem' }}>
        {Story()}
      </div>
    ),
  ],
} satisfies Meta<typeof AccessoryPicker>

export default meta

type Story = StoryObj<typeof meta>

export const Masks: Story = {}

export const Hats: Story = {
  args: { title: 'Hat', kind: 'hat', options: HATS, names: Object.fromEntries(HATS.map((id) => [id, id])), value: null, optional: true },
}
