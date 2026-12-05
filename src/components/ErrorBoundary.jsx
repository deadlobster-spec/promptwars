import { useState, useEffect } from 'react';
import { Shield, Phone, RefreshCw } from 'lucide-react';

/**
 * ErrorBoundary - Catches React rendering errors and displays a user-friendly fallback
 * with a prominent Call 1930 button so a panicked user always has an escape hatch.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ error, errorInfo });
    // Log to console for debugging (not sent to any external service)
    console.error('ArrestShield ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6" role="alert" aria-live="assertive">
          <div className="panel bg-red-950/20 border-red-500/40 rounded-xl p-8 max-w-md w-full text-center space-y-6">
            <div className="p-4 bg-red-500/15 border border-red-500/40 rounded-2xl w-fit mx-auto">
              <Shield className="w-10 h-10 text-red-400" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-red-300">Something Went Wrong</h2>
              <p className="text-zinc-400 text-sm">
                The app encountered an unexpected error. Your data is safe — nothing is stored.
              </p>
            </div>
            <div className="space-y-3">
              <a
                href="tel:1930"
                className="helpline-btn w-full justify-center"
                aria-label="Call India Cyber Helpline 1930"
              >
                <Phone className="w-5 h-5" aria-hidden="true" />
                <span>Call 1930 Helpline</span>
              </a>
              <button
                onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
                className="btn-accessible w-full bg-white/[0.02] border border-white/[0.06] text-zinc-300 hover:bg-white/5 hover:border-white/10"
              >
                <RefreshCw className="w-5 h-5" aria-hidden="true" />
                <span>Reload App</span>
              </button>
            </div>
            <details className="text-left text-xs text-zinc-500">
              <summary className="cursor-pointer mb-2">Error details (for debugging)</summary>
              <pre className="bg-black/40 border border-white/[0.06] rounded-lg p-4 overflow-auto max-h-40 whitespace-pre-wrap break-all">
                {this.state.error?.toString()}
                {this.state.errorInfo?.componentStack}
              </pre>
            </details>
            <p className="text-zinc-600 text-xs font-mono">
              Private · No data sent · Built for PromptWars Hackathon
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}