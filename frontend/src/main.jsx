import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './auth/AuthContext.jsx'
import { AuthInterceptor } from './components/auth/AuthInterceptor.jsx'
import { ServerGate } from './components/server/ServerGate.jsx'
import { ToastProvider } from './components/ui/ToastProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <AuthProvider>
        <AuthInterceptor>
          <ServerGate>
            <App />
          </ServerGate>
        </AuthInterceptor>
      </AuthProvider>
    </ToastProvider>
  </StrictMode>,
)
