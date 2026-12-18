import { useEffect, useState } from 'react'
import type { IdentityChange } from '../../shared/core/types'
import { snapshotOf } from '../stories/snapshot'
import { IdentityNotice } from './IdentityNotice'

interface Props {
  changes: IdentityChange[]
}

// The notice ignores what is already there when it mounts, so the changes arrive after it.
export const IdentityNoticeDemo = ({ changes }: Props) => {
  const [arrived, setArrived] = useState<IdentityChange[]>([])

  useEffect(() => {
    const timer = setTimeout(() => setArrived(changes), 100)
    return () => clearTimeout(timer)
  }, [changes])

  return <IdentityNotice snapshot={snapshotOf({ identityChanges: arrived })} />
}
