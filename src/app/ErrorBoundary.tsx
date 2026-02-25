/**
 * ErrorBoundary — Global Crash Handler
 *
 * Wraps the entire application. If any child component throws
 * during rendering, this catches it and shows a recovery UI
 * instead of a blank white screen.
 */

import { Component, type ErrorInfo, type ReactNode } from "react";

interface EBProps {
    children: ReactNode;
}

interface EBState {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<EBProps, EBState> {
    declare props: Readonly<EBProps>;
    declare state: Readonly<EBState>;
    declare setState: Component<EBProps, EBState>["setState"];

    constructor(props: EBProps) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): EBState {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("ErrorBoundary caught:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-slate-900 flex items-center justify-center p-8">
                    <div className="max-w-md text-center space-y-6">
                        <div className="text-6xl">⚠️</div>
                        <h1 className="text-3xl font-black text-white tracking-tight">
                            Something went wrong
                        </h1>
                        <p className="text-slate-400 leading-relaxed">
                            The application encountered an unexpected error. This has been
                            logged for review.
                        </p>
                        <pre className="text-left text-xs text-red-400 bg-slate-800 p-4 rounded-xl overflow-auto max-h-32">
                            {this.state.error?.message}
                        </pre>
                        <button
                            onClick={() => {
                                this.setState({ hasError: false, error: null });
                                window.location.reload();
                            }}
                            className="px-8 py-4 bg-indigo-600 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-indigo-500 transition-all"
                        >
                            Reload Application
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}
