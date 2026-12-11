import { useState } from 'react'
import { OutfitDialog } from '../outfit/OutfitDialog'

export const OutfitDialogPreview = () => {
  // Opens again once closed, so that the preview never ends.
  const [opening, setOpening] = useState(0)

  return <OutfitDialog key={opening} taken={[]} onClose={() => setOpening((count) => count + 1)} />
}
