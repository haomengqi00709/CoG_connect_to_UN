/**
 * Global error boundary — catches unhandled render errors.
 * @author Nishitha Thatha Anil
 */
import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.MODE !== 'production') {
      console.error('ErrorBoundary caught:', error, info);
    }
    // Forward to any registered error reporter (e.g. Sentry).
    // Initialise by setting: window.__errorReporter = (err, context) => Sentry.captureException(err, { extra: context })
    if (typeof window.__errorReporter === 'function') {
      window.__errorReporter(error, { componentStack: info?.componentStack });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-md p-8 text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h1>
            <p className="text-gray-500 mb-6 text-sm">
              An unexpected error occurred. Please try refreshing the page.
            </p>
            {import.meta.env.MODE !== 'production' && this.state.error && (
              <pre className="text-left text-xs bg-red-50 text-red-700 rounded-lg p-4 mb-6 overflow-auto">
                {this.state.error.toString()}
              </pre>
            )}
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
