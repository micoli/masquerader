import type { Meta, StoryObj } from '@storybook/react-vite'
import { SabotageCard } from './SabotageCard'
import './realLife.css'

const meta = {
  title: 'RealLife/SabotageCard',
  component: SabotageCard,
  args: {
    sabotage: {
      kind: 'boiler',
      seconds: 54,
      codes: [
        { use: 'boilerA', room: 'Cellar', scanned: true },
        { use: 'boilerB', room: 'Attic', scanned: false },
      ],
    },
  },
} satisfies Meta<typeof SabotageCard>

export default meta

export const Default: StoryObj<typeof meta> = {}
