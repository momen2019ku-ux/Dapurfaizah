import React from 'react';
import {AlertTriangle, RefreshCw} from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false, message: ''};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {hasError: true, message: error.message};
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] dark:bg-[#0F1410] p-6">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-800 p-8 text-center shadow-lg">
            <AlertTriangle className="w-10 h-10 text-[#FFB300] mx-auto" />
            <h1 className="mt-4 font-display text-xl font-bold text-[#212121] dark:text-[#F4F7F4]">
              Terjadi Gangguan Koneksi Data
            </h1>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
              Mohon muat ulang halaman. Jika Anda admin, pastikan akun memiliki izin akses yang
              sesuai.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#1B5E20] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Muat Ulang Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
