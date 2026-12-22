import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { GameStore } from './store/GameStore.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GameStore><App /></GameStore>
  </StrictMode>,
)
