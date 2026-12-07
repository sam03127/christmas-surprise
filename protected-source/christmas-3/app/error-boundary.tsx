import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  failed: boolean;
}

/**
 * Catches rendering errors so a broken scene never leaves a blank screen.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Christmas Unwrapped crashed', error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: '2rem', textAlign: 'center', background: '#10271F', color: '#F3EBDD' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: 500 }}>Something went wrong</h1>
          <p style={{ opacity: 0.7 }}>The magic hit a snag. Please reload the page.</p>
          <button type="button" onClick={() => window.location.reload()} style={{ minHeight: 44, padding: '0 1.4rem', borderRadius: 999, border: '1px solid #D5B77D', background: 'transparent', color: '#D5B77D', cursor: 'pointer' }}>
            Reload
          </button>
        </div>
      </main>
    );
  }
}
