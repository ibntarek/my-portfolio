import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/inter/latin-400.css'; import '@fontsource/inter/latin-500.css'; import '@fontsource/inter/latin-600.css'
import '@fontsource/space-grotesk/latin-400.css'; import '@fontsource/space-grotesk/latin-500.css'; import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/jetbrains-mono/latin-400.css'; import '@fontsource/jetbrains-mono/latin-500.css'; import '@fontsource/jetbrains-mono/latin-700.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-300.css'; import '@fontsource/ibm-plex-sans-arabic/arabic-400.css'; import '@fontsource/ibm-plex-sans-arabic/arabic-600.css'
import '@fontsource/ibm-plex-sans-arabic/latin-400.css'
import '@fontsource/tajawal/arabic-700.css'; import '@fontsource/tajawal/arabic-900.css'
import '@fontsource/amiri/arabic-400.css'
import '@fontsource/anton/latin-400.css'
import './lib/theme'
import './lib/i18n'
import { showDebug } from './lib/webgl'
import './styles/index.css'
import App from './App'
createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)

addEventListener('load', showDebug)

// Warm up the Arabic fonts while the page is idle, so the first tap on the language button is instant (no waiting for the font download).
addEventListener('load', () => (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => {
  ['400 1em "IBM Plex Sans Arabic"', '600 1em "IBM Plex Sans Arabic"', '700 1em Tajawal', '900 1em Tajawal'].forEach((f) => document.fonts?.load(f, '\u0639').catch(() => {}))
}, { timeout: 4000 }))
