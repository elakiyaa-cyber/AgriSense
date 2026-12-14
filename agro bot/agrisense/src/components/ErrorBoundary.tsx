import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { hasError: boolean; error?: Error; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('AgriSense error:', error, info);
  }

  reset = () => this.setState({ hasError: false, error: undefined });

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-5 p-8">
          <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
            <AlertTriangle size={28} className="text-red-500" strokeWidth={1.5} />
          </div>
          <div className="text-center max-w-sm">
            <h3 className="text-lg font-bold text-[var(--text-dark)] mb-2">Something went wrong</h3>
            <p className="text-sm text-[var(--text-light)] leading-relaxed mb-1">
              {this.state.error?.message ?? 'An unexpected error occurred in this section.'}
            </p>
            <p className="text-xs text-[var(--text-light)]">Your farm data is safe. Try refreshing this section.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={this.reset}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--green-primary)] text-white text-sm font-semibold hover:bg-[#1B5E20] transition-colors">
              <RefreshCw size={14} /> Try Again
            </button>
            <a href="/dashboard"
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text-mid)] hover:bg-[var(--bg)] transition-colors">
              <Home size={14} /> Dashboard
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
