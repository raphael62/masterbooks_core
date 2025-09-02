// web/src/components/ErrorBoundary.tsx
import React from 'react';

type State = { hasError: boolean; message?: string; stack?: string };

export default class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(err: unknown): State {
    const e = err as Error;
    // Always coerce to a string to avoid null/undefined issues
    return { hasError: true, message: e?.message ?? String(err) };
  }

  componentDidCatch(err: unknown, info: React.ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error('💥 Uncaught render error:', err, info);
    // Coerce possible null/undefined to a string, or omit by setting undefined
    const stack = info?.componentStack ?? '';
    this.setState({ stack: stack || undefined });
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div style={{ padding: 16, background: '#fee2e2', color: '#7f1d1d', fontFamily: 'ui-sans-serif, system-ui' }}>
        <h2 style={{ marginBottom: 8 }}>Something went wrong while rendering.</h2>
        {this.state.message && <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{this.state.message}</pre>}
        {this.state.stack && (
          <>
            <div style={{ marginTop: 8, fontWeight: 600 }}>Component stack:</div>
            <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{this.state.stack}</pre>
          </>
        )}
      </div>
    );
  }
}
