import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { readCode, STATION_IDS } from '../../shared/realLife/codes'
import type { Survey, SurveyedStation } from '../../shared/realLife/survey'
import type { RealAction } from '../../shared/realLife/types'
import { Scanner } from './Scanner'
import { StationForm } from './StationForm'
import { stationName, stationUse } from './stationLabel'

interface Props {
  survey: Survey
  onAct: (action: RealAction) => void
  onClose: () => void
}

export const SurveyScreen = ({ survey, onAct, onClose }: Props) => {
  const { t } = useI18n()
  const [scanning, setScanning] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [refused, setRefused] = useState(false)
  const [lastRoom, setLastRoom] = useState('')
  const known = STATION_IDS.filter((id) => survey[id])

  // The form opens at once: what the code stands for is the surveyor's to say, not the host's.
  const read = (text: string) => {
    setScanning(false)
    const code = readCode(text)
    setRefused(code?.family !== 'station')
    if (code?.family === 'station') setEditing(code.id)
  }

  const record = (entry: SurveyedStation | null) => {
    if (!editing) return
    onAct({ kind: 'survey', station: editing, entry })
    if (entry) setLastRoom(entry.room)
    setEditing(null)
  }

  if (editing) {
    return (
      <div className="real-page">
        <StationForm
          key={editing}
          station={editing}
          survey={survey}
          lastRoom={lastRoom}
          onSave={record}
          onDelete={survey[editing] && (() => record(null))}
          onCancel={() => setEditing(null)}
        />
      </div>
    )
  }

  return (
    <div className="real-page">
      <h2>{t.real.survey}</h2>
      <p className="setting-note">{t.real.surveyHelp}</p>
      <ul className="real-roster">
        {known.map((id) => (
          <li key={id}>
            <button type="button" className="real-station" onClick={() => setEditing(id)}>
              <strong>{survey[id]!.room}</strong>
              <span>{stationUse(t, survey[id]!)}</span>
              <small>{stationName(t, id)}</small>
            </button>
          </li>
        ))}
      </ul>
      <div className="real-scan">
        {refused && <p className="real-toast">{t.real.scanNothing}</p>}
        <button type="button" className="primary real-main" onClick={() => setScanning(true)}>
          📷 {t.real.scan}
        </button>
        <button type="button" className="real-main" onClick={onClose}>
          {t.real.surveyDone}
        </button>
      </div>
      {scanning && <Scanner onRead={read} onClose={() => setScanning(false)} />}
    </div>
  )
}
