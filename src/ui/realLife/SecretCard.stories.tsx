import type { Meta, StoryObj } from '@storybook/react-vite'
import { SecretCard } from './SecretCard'
import { crewmate, impostor, realSnapshot } from './snapshot.fixture'
import './realLife.css'

const meta = {
  title: 'RealLife/SecretCard',
  component: SecretCard,
  args: { snapshot: realSnapshot({ phase: 'playing', own: crewmate }), onAct: () => {} },
} satisfies Meta<typeof SecretCard>

export default meta

export const Default: StoryObj<typeof meta> = {}

export const Impostor: StoryObj<typeof meta> = { args: { snapshot: realSnapshot({ phase: 'playing', own: impostor }) } }
