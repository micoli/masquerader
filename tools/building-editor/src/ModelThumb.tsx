import { useEffect, useState } from 'react'
import { modelThumbnail } from './thumbnailRenderer'

export const ModelThumb = ({ model }: { model: string }) => {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let current = true
    setUrl(null)
    modelThumbnail(model)
      .then((thumbnail) => current && setUrl(thumbnail))
      .catch(() => undefined)
    return () => {
      current = false
    }
  }, [model])

  if (!url) return <span className="thumb" />
  return <img className="thumb" src={url} alt="" />
}
