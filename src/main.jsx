import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Font dimuat lokal lewat Fontsource supaya tampilan tetap konsisten
// walau perangkat sedang offline atau berada di jaringan tertutup.
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/jetbrains-mono'

import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
