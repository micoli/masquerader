import { useState } from 'react'
import { inviteUrl } from '../common/invite'
import { InviteButton } from './InviteButton'
import { InviteDialog } from './InviteDialog'

export const InviteShare = ({ code }: { code: string }) => {
  const [inviting, setInviting] = useState(false)
  const [copied, setCopied] = useState(false)

  const invite = () => {
    setInviting(true)
    setCopied(false)
    navigator.clipboard?.writeText(inviteUrl(code)).then(
      () => setCopied(true),
      () => setCopied(false),
    )
  }

  return (
    <>
      <InviteButton code={code} onInvite={invite} />
      {inviting && <InviteDialog code={code} copied={copied} onClose={() => setInviting(false)} />}
    </>
  )
}
