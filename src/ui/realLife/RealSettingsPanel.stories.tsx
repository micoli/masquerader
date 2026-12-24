import type { Meta, StoryObj } from '@storybook/react-vite'
import { DEFAULT_REAL_SETTINGS } from '../../shared/realLife/settings'
import { RealSettingsPanel } from './RealSettingsPanel'
import './realLife.css'

const meta = {
  title: 'RealLife/RealSettingsPanel',
  component: RealSettingsPanel,
  args: { settings: DEFAULT_REAL_SETTINGS, onChange: () => {} },
} satisfies Meta<typeof RealSettingsPanel>

export default meta

export const Default: StoryObj<typeof meta> = {}
