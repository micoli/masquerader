import { useEffect, useRef } from 'react'
import type { Building } from '../../../src/shared/building/building'
import { ManorStage } from './manorStage'

const REBUILD_DELAY_MS = 250

export const Preview3D = ({ built }: { built: Building | null }) => {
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

  return <div className="preview" ref={container} />
}
