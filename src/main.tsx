import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Open Sans hospedada no próprio app (sem Google Fonts): só os pesos do sistema visual.
import '@fontsource/open-sans/300.css'
import '@fontsource/open-sans/300-italic.css'
import '@fontsource/open-sans/400.css'
import '@fontsource/open-sans/600.css'
import './index.css'
import '@cincoders/cinnamon/cinnamon.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
