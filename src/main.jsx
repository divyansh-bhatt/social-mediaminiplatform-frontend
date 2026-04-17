import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#1A1A1A',
          color: '#E8E0D5',
          border: '1px solid #2A2A2A',
          fontFamily: 'IBM Plex Mono',
          fontSize: '13px',
          borderRadius: '4px',
        },
        success: { iconTheme: { primary: '#46D160', secondary: '#0D0D0D' } },
        error:   { iconTheme: { primary: '#FF585B', secondary: '#0D0D0D' } },
      }}
    />
  </BrowserRouter>
)
