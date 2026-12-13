import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// Register the minimal PWA service worker under the GitHub Pages project path.
// It does not cache portal content or any Supabase/authentication responses.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error) => {
      console.warn('PWA service worker registration failed:', error)
    })
  })
}

class PortalErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Portal render error:', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f5f5f7', color: '#172033', fontFamily: 'system-ui, sans-serif' }}>
          <section style={{ maxWidth: 720, width: '100%', background: '#fff', border: '1px solid #d9dee7', borderRadius: 16, padding: 24, boxSizing: 'border-box' }}>
            <h1 style={{ marginTop: 0 }}>Portal could not load</h1>
            <p>The portal encountered an error while opening. Refresh the page once. If it continues, share the error below with the portal administrator.</p>
            <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', padding: 14, background: '#f3f5f8', borderRadius: 8 }}>{this.state.error.message}</pre>
            <button onClick={() => window.location.reload()} style={{ border: 0, borderRadius: 8, padding: '10px 16px', background: '#173b63', color: '#fff', cursor: 'pointer' }}>Reload portal</button>
          </section>
        </main>
      )
    }
    return this.props.children
  }
}

const rootElement = document.getElementById('root')
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <PortalErrorBoundary><App /></PortalErrorBoundary>
    </React.StrictMode>
  )
} else {
  document.body.innerHTML = '<main style="font-family:system-ui;padding:32px"><h1>Portal could not start</h1><p>The page is missing its root element. Please contact the portal administrator.</p></main>'
}
