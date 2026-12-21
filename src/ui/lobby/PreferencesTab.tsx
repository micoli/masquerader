import { saveNetDebug, useNetDebug } from '@micoli/p2p-game'
import { useState } from 'react'
import { resetBindings } from '../../game/bindingStore'
import { useI18n } from '../../i18n/language'
import { loadTickRate, saveTickRate, TICK_RATES } from '../../net/tickRate'
import { setHudAlign } from '../common/hudAlign'
import { type HudAlign, loadHudAlign } from '../common/storage'
import { BindingsTable } from '../keys/BindingsTable'
import { useKeyCapture } from '../keys/useKeyCapture'
import { LanguageSwitch } from '../menu/LanguageSwitch'
import { MuteButton } from '../menu/MuteButton'
import { SettingChoice } from './SettingChoice'
import { SettingToggle } from './SettingToggle'

const ALIGNS: HudAlign[] = ['centered', 'wide']

export const PreferencesTab = () => {
  const { t } = useI18n()
  const [align, setAlign] = useState(loadHudAlign)
  const [tickRate, setTickRate] = useState(loadTickRate)
  const netDebug = useNetDebug()
  const { bindings, target, listen } = useKeyCapture()

  const chooseAlign = (next: HudAlign) => {
    setHudAlign(next)
    setAlign(next)
  }

  const chooseTickRate = (next: (typeof TICK_RATES)[number]) => {
    saveTickRate(next)
    setTickRate(next)
  }

  return (
    <>
      <section>
        <h4>{t.display}</h4>
        <SettingChoice
          label={t.hudLayout}
          value={align}
          choices={ALIGNS}
          format={(choice) => (choice === 'wide' ? t.hudWideShort : t.hudCenteredShort)}
          onChange={chooseAlign}
        />
        <p className="setting-note">{t.hudAlignHint}</p>
        <div className="row">
          <span>{t.language}</span>
          <LanguageSwitch />
        </div>
        <div className="row">
          <span>{t.sound}</span>
          <MuteButton />
        </div>
        <SettingToggle label={t.netDebug} checked={netDebug} onChange={saveNetDebug} />
        <p className="setting-note">{t.netDebugHint}</p>
      </section>
      <section>
        <h4>{t.settingsHost}</h4>
        <SettingChoice label={t.tickRate} value={tickRate} choices={TICK_RATES} format={(rate) => `${rate} Hz`} onChange={chooseTickRate} />
        <p className="setting-note">{t.tickRateNote}</p>
      </section>
      <section>
        <h4>{t.keybindings}</h4>
        <p className="setting-note">{t.keybindingsHint}</p>
        <BindingsTable bindings={bindings} target={target} onListen={listen} />
        <button className="reset-keys" onClick={resetBindings}>
          {t.resetKeys}
        </button>
      </section>
    </>
  )
}
