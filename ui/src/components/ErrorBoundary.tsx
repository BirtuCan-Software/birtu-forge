import { Component, ErrorInfo, ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled interface error", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <main className="min-h-screen bg-[var(--surface-0)] text-[var(--text-primary)] grid place-items-center p-6">
        <section className="w-full max-w-lg border border-[var(--status-danger)]/50 bg-[var(--surface-1)] p-8 space-y-4">
          <p className="text-xs font-mono-data uppercase tracking-wider text-[var(--status-danger)]">Interface recovered</p>
          <h1 className="text-xl font-bold">This page could not be displayed.</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Your data is safe. Retry the page, or return to the dashboard.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => this.setState({ error: null })}
              className="bg-[var(--tangelo-500)] px-4 py-2 text-xs font-bold text-[var(--text-on-tangelo)]"
            >
              Retry
            </button>
            <button
              onClick={() => {
                window.location.hash = "/dashboard";
                this.setState({ error: null });
              }}
              className="border border-[var(--border-strong)] px-4 py-2 text-xs font-bold"
            >
              Dashboard
            </button>
          </div>
        </section>
      </main>
    );
  }
}
