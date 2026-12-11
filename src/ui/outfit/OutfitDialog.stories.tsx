import type { Meta, StoryObj } from '@storybook/react-vite'
import { Restarting } from '../stories/Restarting'
import { OutfitDialog } from './OutfitDialog'

const meta = { title: 'Outfit/OutfitDialog', component: OutfitDialog, args: { onClose: () => {} } } satisfies Meta<typeof OutfitDialog>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { taken: [] },
  render: (args) => <Restarting>{(restart) => <OutfitDialog {...args} onClose={restart} />}</Restarting>,
}
