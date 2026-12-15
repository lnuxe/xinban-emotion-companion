import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

/** 首帧前先定主题，避免深色模式闪白 */
function applyInitialTheme() {
  try {
    const raw = localStorage.getItem('xinban.settings.v2')
    const theme = raw ? (JSON.parse(raw).theme ?? 'system') : 'system'
    const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.classList.toggle('dark', dark)
  } catch {
    /* ignore */
  }
}
applyInitialTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
