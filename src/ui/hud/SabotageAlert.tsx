import { useI18n } from '../../i18n/language'
import type { SabotageView } from '../../shared/core/types'

export const SabotageAlert = ({ sabotage }: { sabotage: SabotageView }) => {
  const { t } = useI18n()
  const rooms = sabotage.stations.map((station) => t.rooms[station.room] ?? station.room).join(' + ')

  return (
    <div className="sabotage-alert" role="alert">
      <strong>
        {sabotage.kind === 'lights' && t.lightsOut}
        {sabotage.kind === 'communications' && t.communicationsOut}
        {sabotage.kind === 'boiler' && `${t.boilerAlarm} : ${sabotage.seconds}s`}
      </strong>
      <span>
        {rooms}
        {sabotage.kind === 'boiler' && ` (${t.boilerHint})`}
      </span>
    </div>
  )
}
