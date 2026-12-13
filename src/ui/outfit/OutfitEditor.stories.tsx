import type { Meta, StoryObj } from '@storybook/react-vite'
import { OutfitEditor } from './OutfitEditor'

const meta = {
  title: 'Outfit/OutfitEditor',
  component: OutfitEditor,
  args: { taken: [], confirm: { onWear: () => {}, onCancel: () => {} } },
  decorators: [
    (Story) => (
      <div className="outfit-inline" style={{ width: '20rem' }}>
        {Story()}
      </div>
    ),
  ],
} satisfies Meta<typeof OutfitEditor>

export default meta

type Story = StoryObj<typeof meta>

export const Confirmed: Story = {}

export const Live: Story = { args: { confirm: { onChange: () => {} } } }
