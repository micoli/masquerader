import { type FormEvent, useId, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { TaskKind } from '../../shared/core/types'
import { stationCode } from '../../shared/realLife/codes'
import { ROOM_LENGTH, STATION_USES, type StationUse, type Survey, type SurveyedStation } from '../../shared/realLife/survey'
import { REAL_LIFE_KINDS } from '../../shared/rules/taskKinds'
import { stationName } from './stationLabel'

interface Props {
  station: string
  survey: Survey
  // The room of the last code, since several often follow in one room.
  lastRoom: string
  onSave: (entry: SurveyedStation) => void
  onDelete?: () => void
  onCancel: () => void
}

const usualUse = (station: string): StationUse => {
  const mark = stationCode(station)?.mark
  return !mark || mark === 'station' ? 'task' : mark
}

export const StationForm = ({ station, survey, lastRoom, onSave, onDelete, onCancel }: Props) => {
  const { t } = useI18n()
  const rooms = useId()
  const known = survey[station]
  const taken = new Set(Object.values(survey).flatMap((entry) => (entry.use === 'task' ? [entry.task] : [])))
  const [room, setRoom] = useState(known?.room ?? lastRoom)
  const [use, setUse] = useState<StationUse>(known?.use ?? usualUse(station))
  const [task, setTask] = useState<TaskKind>(
    known?.use === 'task' ? known.task : (REAL_LIFE_KINDS.find((kind) => !taken.has(kind)) ?? REAL_LIFE_KINDS[0]!),
  )

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!room.trim()) return
    onSave(use === 'task' ? { room, use, task } : { room, use })
  }

  return (
    <form className="real-section" aria-label={stationName(t, station)} onSubmit={save}>
      <h3>{stationName(t, station)}</h3>
      <label>
        {t.real.room}
        <input
          type="text"
          autoComplete="off"
          list={rooms}
          maxLength={ROOM_LENGTH}
          value={room}
          onChange={(event) => setRoom(event.target.value)}
        />
      </label>
      <datalist id={rooms}>
        {[...new Set(Object.values(survey).map((entry) => entry.room))].map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <label>
        {t.real.stationUse}
        <select value={use} onChange={(event) => setUse(event.target.value as StationUse)}>
          {STATION_USES.map((choice) => (
            <option key={choice} value={choice}>
              {choice === 'task' ? t.real.useTask : t.real.stationMarks[choice]}
            </option>
          ))}
        </select>
      </label>
      {use === 'task' && (
        <label>
          {t.real.useTask}
          <select value={task} onChange={(event) => setTask(event.target.value as TaskKind)}>
            {REAL_LIFE_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {t.taskNames[kind]}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="real-actions">
        <button type="button" onClick={onCancel}>
          {t.cancel}
        </button>
        {onDelete && (
          <button type="button" onClick={onDelete}>
            {t.real.stationDelete}
          </button>
        )}
        <button className="primary" disabled={!room.trim()}>
          {t.real.stationSave}
        </button>
      </div>
    </form>
  )
}
