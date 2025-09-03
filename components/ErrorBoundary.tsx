
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

const SadIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
);


class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // You can also log the error to an error reporting service
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ error, errorInfo });
  }
  
  private handleCopyError = () => {
      if (this.state.error && this.state.errorInfo) {
          const errorDetails = `
Error: ${this.state.error.toString()}

Component Stack: 
${this.state.errorInfo.componentStack}
          `;
          navigator.clipboard.writeText(errorDetails.trim())
            .then(() => alert('Error details copied to clipboard!'))
            .catch(err => console.error('Failed to copy error details: ', err));
      }
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen w-screen bg-gray-900 text-white flex items-center justify-center p-4">
             <div className="w-full max-w-lg bg-red-900/30 border border-red-500/50 rounded-3xl backdrop-blur-2xl shadow-2xl p-8 flex flex-col items-center text-center">
                <SadIcon className="w-16 h-16 text-red-400 mb-4" />
                <h1 className="text-3xl font-bold text-white mb-2">An Unexpected Error Occurred</h1>
                <p className="text-red-200/80 mb-6">We're sorry, but the application has run into a problem. Please try reloading the page.</p>

                <div className="flex gap-4 mb-6">
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-2 rounded-full font-semibold text-white bg-gradient-to-r from-fuchsia-600 to-purple-600 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transform transition-all duration-300"
                    >
                        Reload Application
                    </button>
                </div>
                
                <details className="w-full text-left">
                    <summary className="cursor-pointer text-sm text-white/60 hover:text-white transition-colors">
                        Report Bug
                    </summary>
                    <div className="mt-2 p-3 bg-black/40 rounded-lg text-xs text-white/70 max-h-48 overflow-y-auto">
                        <p className="mb-2 font-semibold">Please copy the details below and paste them in your next message to the developer.</p>
                        <button onClick={this.handleCopyError} className="mb-3 w-full text-center py-1.5 bg-white/20 hover:bg-white/30 rounded-md text-white font-semibold text-xs transition-colors">Copy Details</button>
                        <pre className="whitespace-pre-wrap font-mono">
                            {this.state.error?.toString()}
                            {this.state.errorInfo?.componentStack}
                        </pre>
                    </div>
                </details>
             </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
