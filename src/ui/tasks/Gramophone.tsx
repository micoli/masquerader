import type { CSSProperties } from 'react'

interface Props {
  progress: number
  spinning: boolean
  armDown: boolean
}

export const Gramophone = ({ progress, spinning, armDown }: Props) => {
  const style = { '--progress': progress } as CSSProperties

  return (
    <div className="gramophone" aria-hidden="true">
      <div className={spinning ? 'record spinning' : 'record'} style={style}>
        <span className="record-label" />
      </div>
      <span className="record-sheen" />
      <span className={armDown ? 'tonearm down' : 'tonearm'} style={style} />
    </div>
  )
}
