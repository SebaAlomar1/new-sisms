import { Component, type ErrorInfo, type ReactNode } from "react";
import i18n from "../../i18n/config";

type Props = { children: ReactNode; fallback?: ReactNode };

type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="mx-auto max-w-lg p-8 text-center" role="alert">
          <h1 className="type-page-title text-error">{i18n.t("ui.errorTitle")}</h1>
          <p className="mt-2 type-body text-text-secondary">{this.state.error.message}</p>
          <button
            type="button"
            className="mt-6 rounded-xl border border-border bg-surface px-4 py-2 type-button text-text-main hover:bg-primary-soft"
            onClick={() => window.location.reload()}
          >
            {i18n.t("ui.reloadPage")}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
