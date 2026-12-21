import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kesalahan tidak terduga pada aplikasi.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-300 rounded-xl p-6 space-y-3">
            <h1 className="font-display font-bold text-lg text-slate-900">
              Terjadi Gangguan Pada Studio
            </h1>
            <p className="text-xs text-slate-600 break-words font-mono bg-slate-50 p-3 rounded border border-slate-200">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-md bg-[#0284C7] text-white text-xs font-semibold"
            >
              Muat Ulang Studio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
