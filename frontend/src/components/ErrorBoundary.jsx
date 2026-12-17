import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error, info) {
    console.error("ErrorBoundary:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-center py-24 bg-white border border-stone-200 p-8">
          <p className="text-xs uppercase tracking-[0.18em] text-red-600 mb-2">Unexpected Error</p>
          <h2 className="text-2xl font-semibold text-stone-900 mb-2">Something went wrong</h2>
          <p className="text-sm text-stone-500 mb-6">{this.state.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-stone-900 hover:bg-stone-800 text-white px-6 py-3 text-xs uppercase tracking-[0.14em] font-semibold cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
