import type { Meta, StoryObj } from '@storybook/react-vite'
import type { Session } from '../../net/session'
import { HOST_SEARCH_MS, ResumePrompt } from './ResumePrompt'

const session: Session = {
  subscribe: () => () => {},
  subscribeVoice: () => () => {},
  sendInput: () => {},
  act: () => {},
  leave: () => {},
}

const meta = {
  title: 'Screens/ResumePrompt',
  component: ResumePrompt,
  args: { session, searchMs: 0, onResume: () => {}, onDiscard: () => {} },
} satisfies Meta<typeof ResumePrompt>

export default meta

type Story = StoryObj<typeof meta>

export const Searching: Story = { args: { searchMs: HOST_SEARCH_MS } }

export const NoHostFound: Story = {}
