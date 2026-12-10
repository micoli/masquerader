import { useEffect, useRef, useState } from 'react'
import { OutfitStage } from '../../game/outfitStage'
import type { Outfit } from '../../shared/core/outfit'

interface Props {
  outfit: Outfit
  color: string
}

export const OutfitPreview = ({ outfit, color }: Props) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [stage, setStage] = useState<OutfitStage | null>(null)

  useEffect(() => {
    const created = new OutfitStage(canvas.current!)
    setStage(created)
    return () => created.dispose()
  }, [])

  useEffect(() => void stage?.show(outfit, color), [stage, outfit, color])

  return <canvas ref={canvas} className="outfit-preview" />
}
