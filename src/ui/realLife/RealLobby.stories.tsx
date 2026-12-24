import type { Meta, StoryObj } from '@storybook/react-vite'
import { RealLobby } from './RealLobby'
import { idleScan, realControls, realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/RealLobby',
  component: RealLobby,
  args: { snapshot: realSnapshot(), code: 'ABC234', onAct: () => {}, onRename: () => {}, scan: idleScan },
} satisfies Meta<typeof RealLobby>

export default meta

type Story = StoryObj<typeof meta>

export const Host: Story = { args: { controls: realControls } }

export const Guest: Story = { args: { snapshot: realSnapshot({ selfId: 'p2' }) } }
