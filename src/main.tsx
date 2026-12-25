import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cinzel-decorative/700.css'
import '@fontsource-variable/eb-garamond'
import '@fontsource-variable/inter'
import './styles.scss'
import './profile.scss'
import './trail.scss'
import './stage.scss'
import './extras.scss'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
