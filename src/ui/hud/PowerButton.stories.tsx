import type { Meta, StoryObj } from '@storybook/react-vite'
import type { Actions } from '../../shared/core/types'
import { snapshotOf } from '../stories/snapshot'
import { PowerButton } from './PowerButton'

const power = (overrides: Partial<NonNullable<Actions['power']>>): NonNullable<Actions['power']> => ({
  aim: 'near',
  ready: false,
  cooldown: 0,
  wait: null,
  target: null,
  active: null,
  tally: null,
  ...overrides,
})

const withPower = (special: 'fortuneTeller' | 'forger' | 'butler', overrides: Partial<NonNullable<Actions['power']>>) => {
  const base = snapshotOf({ special })
  return snapshotOf({ special, actions: { ...base.actions, power: power(overrides) } })
}

const meta = { title: 'HUD/PowerButton', component: PowerButton, args: { active: false, onAct: () => {} } } satisfies Meta<
  typeof PowerButton
>

export default meta

type Story = StoryObj<typeof meta>

export const Ready: Story = { args: { snapshot: withPower('fortuneTeller', { ready: true, target: 'bot-2' }) } }
export const NoTarget: Story = { args: { snapshot: withPower('fortuneTeller', {}) } }
export const Cooldown: Story = { args: { snapshot: withPower('forger', { cooldown: 32 }) } }
export const AfterMeeting: Story = { args: { snapshot: withPower('butler', { aim: 'none', wait: 'meeting' }) } }
