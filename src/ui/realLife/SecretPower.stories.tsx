import type { Meta, StoryObj } from '@storybook/react-vite'
import { SecretPower } from './SecretPower'
import { realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/SecretPower',
  component: SecretPower,
  args: {
    role: 'fortuneTeller',
    power: { byScan: true, ready: true, armed: false, cooldown: 0, wait: null, tally: null },
    candidates: realSnapshot({ phase: 'playing' }).roster,
    onAct: () => {},
  },
} satisfies Meta<typeof SecretPower>

export default meta

export const Default: StoryObj<typeof meta> = {}

export const Armed: StoryObj<typeof meta> = { args: { power: { ...meta.args.power, armed: true } } }

export const Chosen: StoryObj<typeof meta> = { args: { role: 'bodyguard', power: { ...meta.args.power, byScan: false } } }
