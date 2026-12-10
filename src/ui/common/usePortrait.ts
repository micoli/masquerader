import { useEffect, useState } from 'react'
import { portraitOf } from '../../game/portrait'
import { outfitKey, type Outfit } from '../../shared/core/outfit'

export const usePortrait = (outfit: Outfit, color: string): string | null => {
  const [url, setUrl] = useState<string | null>(null)
  const key = `${outfitKey(outfit)}|${color}`

  useEffect(() => {
    let current = true
    portraitOf(outfit, color).then(
      (drawn) => current && setUrl(drawn),
      () => current && setUrl(null),
    )
    return () => void (current = false)
  }, [key])

  return url
}
