import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App'
import { IS_MAC_SHELL } from './glass/shell'

if (IS_MAC_SHELL) document.documentElement.dataset.shell = 'mac'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
