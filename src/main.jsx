import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import Main1 from '../components/mainComponent.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>

    <Main1 />
  </StrictMode>,
)
