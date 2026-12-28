import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cinzel-decorative/700.css'
import '@fontsource-variable/alegreya'
import './styles.scss'
import './profile.scss'
import './trail.scss'
import './stage.scss'
import './extras.scss'
import './awards.scss'
import App from './App'
import { paintUI } from './scene/paintUI'

paintUI()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
