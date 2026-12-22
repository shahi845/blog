import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering issue occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917] flex items-center justify-center px-6 py-20">
          <div className="max-w-lg w-full border-t border-b border-[#D6CEBE] py-10 text-center">
            <p className="font-mono text-xs tracking-wider text-[#78716C] mb-3">
              Reading Notice
            </p>
            <h1 className="font-display text-3xl font-semibold mb-4">
              Something interrupted the page
            </h1>
            <p className="font-prose text-[#57534E] leading-relaxed mb-8">
              We ran into an unexpected error while rendering this view. Reloading the
              broadsheet usually restores your place cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#1C1917] text-[#FBF9F5] text-sm font-medium hover:bg-[#1E3A8A] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
