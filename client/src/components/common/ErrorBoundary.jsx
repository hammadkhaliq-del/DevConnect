import { Component } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, message: "" };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            message: error?.message || "An unexpected error occurred.",
        };
    }

    componentDidCatch() {
        // Error captured by fallback UI
    }

    handleReload = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-screen items-center justify-center bg-[#07080B] px-6 text-zinc-100">
                    <div className="surface-card w-full max-w-md rounded-2xl p-8 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-400">
                            <AlertTriangle size={22} />
                        </div>
                        <h1 className="font-display text-xl font-bold text-white">
                            Something went wrong
                        </h1>
                        <p className="mt-2 text-sm text-zinc-400">
                            {this.state.message}
                        </p>
                        <button
                            type="button"
                            onClick={this.handleReload}
                            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                        >
                            <RefreshCw size={15} />
                            Reload Page
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
