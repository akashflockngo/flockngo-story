import React from 'react'
import { BRAND_CONFIG } from '../config/brand'

interface State {
  failed: boolean
}

/** Last line of defence: if rendering throws, show a way forward instead of a blank page */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('Page failed to render', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="min-h-screen bg-night text-night-text flex items-center justify-center p-8 text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-bold text-white">Something went wrong loading this page.</h1>
          <p className="mt-4 text-night-muted">Reloading usually fixes it. You can also go straight to the app.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              Reload the page
            </button>
            <a href={BRAND_CONFIG.primaryCtaUrl} className="link-under text-white/90 self-center" rel="noopener noreferrer">
              Open FlocknGo
            </a>
          </div>
        </div>
      </main>
    )
  }
}
