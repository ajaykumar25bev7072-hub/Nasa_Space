import { Component } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error(`[${this.props.title || "Panel"}]`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback" role="alert">
          <AlertTriangle size={20} aria-hidden="true" />
          <div>
            <strong>{this.props.title || "Module offline"}</strong>
            <p>
              {this.props.message ||
                "This panel could not render. The rest of the dashboard is still active."}
            </p>
            <button
              type="button"
              className="error-retry"
              onClick={() => this.setState({ hasError: false })}
            >
              <RotateCcw size={12} aria-hidden="true" /> Retry
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
