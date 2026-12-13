import type { Meta, StoryObj } from '@storybook/react-vite'
import { Restarting } from '../stories/Restarting'
import { PreferencesDialog } from './PreferencesDialog'

const meta = { title: 'Lobby/PreferencesDialog', component: PreferencesDialog, args: { onClose: () => {} } } satisfies Meta<
  typeof PreferencesDialog
>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => <Restarting>{(restart) => <PreferencesDialog onClose={restart} />}</Restarting>,
}
