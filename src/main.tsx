import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Inter, the FlocknGo app typeface, served from this site (no third-party font requests)
import '@fontsource-variable/inter'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
