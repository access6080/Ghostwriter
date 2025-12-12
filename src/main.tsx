import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import ContextManager from './features/context-manager/ContextManager.tsx'
import './index.css'

// Check if we're loading the Context Manager window
const isContextManager = window.location.hash === '#/context-manager'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isContextManager ? <ContextManager /> : <App />}
  </React.StrictMode>,
)

// Use contextBridge
window.ipcRenderer.on('main-process-message', (_event, message) => {
  console.log(message)
})
