import '../monitoring/instrument'
import * as Sentry from '@sentry/react'
import { createRoot } from 'react-dom/client'
import { LanguageProvider } from '../i18n/LanguageProvider'
import './styles.css'
import { App } from './App'
import './phone.css'
import { initHudAlign } from './common/hudAlign'
import { restoreLastGame } from './common/lastGame'
import { registerServiceWorker } from './common/registerServiceWorker'
import { trackVisibleHeight } from './common/visibleHeight'

initHudAlign()
registerServiceWorker()
trackVisibleHeight()
restoreLastGame()

createRoot(document.getElementById('root')!, {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>,
)
