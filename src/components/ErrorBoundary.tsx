import React, { ErrorInfo, ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Btn } from "./ui/custom";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] h-full p-6 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
            <AlertCircle size={32} className="text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-[#1A1A1A] mb-2 font-['Playfair_Display',serif]">
            Oops, Terjadi Kesalahan
          </h2>
          <p className="text-[#9B7B88] text-sm mb-6 max-w-md">
            Maaf, kami mengalami masalah saat memuat halaman ini. Silakan muat ulang halaman.
          </p>
          <div className="flex gap-3">
            <Btn onClick={() => window.location.reload()} variant="primary">
              Muat Ulang Halaman
            </Btn>
            <Btn onClick={() => this.setState({ hasError: false, error: null })} variant="outline">
              Coba Lagi
            </Btn>
          </div>
          
          {import.meta.env.DEV && this.state.error && (
            <div className="mt-8 text-left bg-gray-50 p-4 rounded-xl text-xs overflow-auto max-w-2xl w-full border border-gray-200 text-gray-700">
              <p className="font-bold text-red-600 mb-1">{this.state.error.toString()}</p>
              <pre>{this.state.error.stack}</pre>
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
