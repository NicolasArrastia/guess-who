import { inject } from '@vercel/analytics'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { I18nProvider } from './i18n/I18nProvider.jsx'
import './styles/tokens.css'
import './styles/base.css'
import './styles/table.css'
import './styles/config.css'
import './styles/overlays.css'
import './styles/avatar.css'

inject()

createRoot(document.getElementById('root')).render(
  <I18nProvider>
    <App />
  </I18nProvider>,
)
