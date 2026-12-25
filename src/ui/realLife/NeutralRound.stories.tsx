import type { Meta, StoryObj } from '@storybook/react-vite'
import { NeutralRound } from './NeutralRound'
import { realControls, realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/NeutralRound',
  component: NeutralRound,
  args: { snapshot: realSnapshot({ phase: 'playing', selfId: 'host', own: null }), controls: realControls },
} satisfies Meta<typeof NeutralRound>

export default meta

export const Default: StoryObj<typeof meta> = {}

export const Meeting: StoryObj<typeof meta> = {
  args: { snapshot: realSnapshot({ phase: 'meeting', selfId: 'host', own: null, seconds: 42 }) },
}

export const Watching: StoryObj<typeof meta> = { args: { controls: undefined } }
