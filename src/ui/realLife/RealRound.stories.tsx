import type { Meta, StoryObj } from '@storybook/react-vite'
import { RealRound } from './RealRound'
import { crewmate, idleScan, realControls, realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/RealRound',
  component: RealRound,
  args: {
    snapshot: realSnapshot({ phase: 'scatter', seconds: 24, own: crewmate }),
    scan: idleScan,
    onAct: () => {},
    controls: realControls,
  },
} satisfies Meta<typeof RealRound>

export default meta

export const Default: StoryObj<typeof meta> = {}

export const Playing: StoryObj<typeof meta> = { args: { snapshot: realSnapshot({ phase: 'playing', own: crewmate }) } }
