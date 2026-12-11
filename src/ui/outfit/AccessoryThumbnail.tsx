import { useEffect, useState } from 'react'
import { accessoryThumbnail } from '../../game/accessoryThumbnails'

interface Props {
  accessory: string
  colour: string
  tint: string
  name: string
}

export const AccessoryThumbnail = ({ accessory, colour, tint, name }: Props) => {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let current = true
    accessoryThumbnail(accessory, colour, tint).then(
      (drawn) => current && setUrl(drawn),
      () => current && setUrl(null),
    )
    return () => {
      current = false
    }
  }, [accessory, colour, tint])

  if (!url) return <span className="thumbnail-name">{name}</span>

  return <img src={url} alt={name} draggable={false} />
}
