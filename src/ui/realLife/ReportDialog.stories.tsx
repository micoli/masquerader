import type { Meta, StoryObj } from '@storybook/react-vite'
import { ReportDialog } from './ReportDialog'
import './realLife.css'

const meta = {
  title: 'RealLife/ReportDialog',
  component: ReportDialog,
  args: { name: 'Bruno', onAct: () => {} },
} satisfies Meta<typeof ReportDialog>

export default meta

export const Default: StoryObj<typeof meta> = {}
