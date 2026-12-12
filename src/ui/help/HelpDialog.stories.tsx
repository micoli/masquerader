import type { Meta, StoryObj } from '@storybook/react-vite'
import { Restarting } from '../stories/Restarting'
import { HelpDialog } from './HelpDialog'

const meta = { title: 'Help/HelpDialog', component: HelpDialog, args: { onClose: () => {} } } satisfies Meta<typeof HelpDialog>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => <Restarting>{(restart) => <HelpDialog onClose={restart} />}</Restarting>,
}

export const Mobile: Story = {
  ...Default,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
