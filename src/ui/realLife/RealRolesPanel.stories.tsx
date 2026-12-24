import type { Meta, StoryObj } from '@storybook/react-vite'
import { DEFAULT_REAL_SETTINGS } from '../../shared/realLife/settings'
import { RealRolesPanel } from './RealRolesPanel'
import './realLife.css'

const meta = {
  title: 'RealLife/RealRolesPanel',
  component: RealRolesPanel,
  args: { settings: DEFAULT_REAL_SETTINGS, onChange: () => {} },
} satisfies Meta<typeof RealRolesPanel>

export default meta

export const Default: StoryObj<typeof meta> = {}
