import type { Meta, StoryObj } from '@storybook/react-vite'
import { ScanButton } from './ScanButton'
import { idleScan } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/ScanButton',
  component: ScanButton,
  args: { scan: idleScan },
} satisfies Meta<typeof ScanButton>

export default meta

export const Default: StoryObj<typeof meta> = {}
