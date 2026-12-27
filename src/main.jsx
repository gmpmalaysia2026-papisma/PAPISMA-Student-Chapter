import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { ToastProvider } from './components/ui'
import { SiteProvider } from './lib/site'
import { SessionProvider } from './lib/session'
import './styles.css'

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch((e) => console.error('Service worker gagal didaftar', e))
}

createRoot(document.getElementById('root')).render(
  <HashRouter><ToastProvider><SessionProvider><SiteProvider><App /></SiteProvider></SessionProvider></ToastProvider></HashRouter>,
)
