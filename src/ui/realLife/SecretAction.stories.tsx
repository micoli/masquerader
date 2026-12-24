import type { Meta, StoryObj } from '@storybook/react-vite'
import { SecretAction } from './SecretAction'
import './realLife.css'

const meta = {
  title: 'RealLife/SecretAction',
  component: SecretAction,
  args: { label: 'Sabotage the boiler', onUse: () => {} },
} satisfies Meta<typeof SecretAction>

export default meta

export const Default: StoryObj<typeof meta> = {}
