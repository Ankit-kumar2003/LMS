import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ToastProvider } from './context/ToastContext.tsx'
import { LmsProvider } from './context/LmsContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <LmsProvider>
        <App />
      </LmsProvider>
    </ToastProvider>
  </StrictMode>,
)

