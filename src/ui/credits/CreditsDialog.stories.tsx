import type { Meta, StoryObj } from '@storybook/react-vite'
import { Restarting } from '../stories/Restarting'
import { CreditsDialog } from './CreditsDialog'

const meta = { title: 'Credits/CreditsDialog', component: CreditsDialog, args: { onClose: () => {} } } satisfies Meta<typeof CreditsDialog>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => <Restarting>{(restart) => <CreditsDialog onClose={restart} />}</Restarting>,
}
