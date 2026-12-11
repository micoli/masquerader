import type { Meta, StoryObj } from '@storybook/react-vite'
import { SaveIcon } from './SaveIcon'

const meta = { title: 'Common/SaveIcon', component: SaveIcon } satisfies Meta<typeof SaveIcon>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <button className="icon-button" aria-label="Save">
      <SaveIcon />
    </button>
  ),
}
