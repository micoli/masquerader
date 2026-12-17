import { useEffect, useRef } from 'react'
import type { Building } from '../../../src/shared/building/building'
import { ManorStage } from './manorStage'

const REBUILD_DELAY_MS = 250

interface Props {
  built: Building | null
  height: number
  shutRoom: string | null
  inGame: boolean
  onInGame: (inGame: boolean) => void
}

export const Preview3D = ({ built, height, shutRoom, inGame, onInGame }: Props) => {
  const container = useRef<HTMLDivElement>(null)
  const stage = useRef<ManorStage | null>(null)

  useEffect(() => {
    stage.current = new ManorStage(container.current!, { editing: false })
    return () => stage.current?.dispose()
  }, [])

  useEffect(() => {
    if (!built) return
    const timer = setTimeout(() => stage.current?.show(built), REBUILD_DELAY_MS)
    return () => clearTimeout(timer)
  }, [built])

  useEffect(() => stage.current?.shut(shutRoom), [shutRoom])

  useEffect(() => stage.current?.setInGame(inGame), [inGame])

  return (
    <>
      <label className="preview-mode">
        <input type="checkbox" checked={inGame} onChange={(e) => onInGame(e.target.checked)} />
        In-game view
      </label>
      <div className="preview" style={{ height }} ref={container} />
    </>
  )
}
