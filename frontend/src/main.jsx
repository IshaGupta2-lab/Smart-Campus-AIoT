import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css' // <--- MAKE SURE THIS EXACT LINE IS HERE!
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)