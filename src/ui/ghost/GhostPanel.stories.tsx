import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { Action, GhostChatView, Prediction } from '../../shared/core/types'
import { SELF } from '../stories/players'
import { snapshotOf } from '../stories/snapshot'
import { GhostPanel } from './GhostPanel'
import '../meeting/MeetingPanel.css'

const FIRST: GhostChatView = {
  total: 2,
  lines: [
    { from: 'bot-1', text: 'Already?', ghost: true },
    { from: SELF, text: 'I never saw them coming.', ghost: true },
  ],
}

const Demo = ({ initiallyOpen }: { initiallyOpen: boolean }) => {
  const [open, setOpen] = useState(initiallyOpen)
  const [chat, setChat] = useState(FIRST)
  const [own, setOwn] = useState<Prediction>({})
  const act = (action: Action) => {
    if (action.kind === 'chat') say(SELF, action.text)
    if (action.kind === 'predict') setOwn({ ...own, [action.about]: action.target })
  }
  const say = (from: string, text: string) =>
    setChat(({ total, lines }) => ({ total: total + 1, lines: [...lines, { from, text, ghost: true }] }))

  return (
    <>
      <button onClick={() => say('bot-1', 'Look at the library!')}>Receive</button>
      <GhostPanel
        chat={chat}
        roster={snapshotOf().roster}
        selfId={SELF}
        predictions={{ [SELF]: own, 'bot-1': { victim: 'bot-3', ejected: null } }}
        canPredict
        open={open}
        onToggle={setOpen}
        onAct={act}
      />
    </>
  )
}

const meta = { title: 'Ghost/GhostPanel' } satisfies Meta

export default meta

type Story = StoryObj

export const Open: Story = { render: () => <Demo initiallyOpen /> }
export const Folded: Story = { render: () => <Demo initiallyOpen={false} /> }
