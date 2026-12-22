import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { snapshotOf } from '../stories/snapshot'
import { FollowBar } from './FollowBar'

const Demo = () => {
  const [following, setFollowing] = useState<string | null>(null)

  return (
    <FollowBar
      roster={snapshotOf().roster}
      following={following}
      active
      onAct={(action) => action.kind === 'follow' && setFollowing(action.target)}
    />
  )
}

const meta = { title: 'Ghost/FollowBar' } satisfies Meta

export default meta

export const Default: StoryObj = { render: () => <Demo /> }
