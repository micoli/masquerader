import type { Meta, StoryObj } from '@storybook/react-vite'
import { IdentityNoticeDemo } from './IdentityNoticeDemo'

const meta = { title: 'HUD/IdentityNotice', component: IdentityNoticeDemo } satisfies Meta<typeof IdentityNoticeDemo>

export default meta

type Story = StoryObj<typeof meta>

export const Renamed: Story = { args: { changes: [{ id: 1, kind: 'name', from: 'Colombine', to: 'Pierrot' }] } }

export const Restyled: Story = { args: { changes: [{ id: 1, kind: 'outfit', from: 'Colombine', to: 'Colombine' }] } }

export const Several: Story = {
  args: {
    changes: [
      { id: 1, kind: 'name', from: 'Colombine', to: 'Pierrot' },
      { id: 2, kind: 'outfit', from: 'Arlequin', to: 'Arlequin' },
    ],
  },
}
