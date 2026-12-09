import { createRoot } from 'react-dom/client'
import { LanguageProvider } from '../i18n/LanguageProvider'
import './styles.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>,
)
