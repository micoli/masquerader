import type { Meta, StoryObj } from '@storybook/react-vite'
import { SPECIAL_ROLES } from '../../shared/roles/roles'
import { RoleIcon } from './RoleIcon'

const meta = { title: 'Roles/RoleIcon', component: RoleIcon } satisfies Meta<typeof RoleIcon>

export default meta

type Story = StoryObj<typeof meta>

export const Single: Story = { args: { glyph: 'forger', size: 48 } }

export const Gallery: Story = {
  args: { glyph: 'forger' },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      {[...SPECIAL_ROLES, 'lovers' as const].map((role) => (
        <RoleIcon key={role} glyph={role} size={40} />
      ))}
    </div>
  ),
}
