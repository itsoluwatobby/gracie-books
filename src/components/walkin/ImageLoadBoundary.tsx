import { Component, ReactNode } from 'react';

type ImageLoadBoundaryProps = {
  children: ReactNode;
  fallback: ReactNode;
};
type ImageLoadBoundaryState = { hasError: boolean };

// Suspense alone only covers the "still loading" state — a rejected texture
// load (404, network error) surfaces as a thrown error on the next render,
// which needs an actual error boundary to catch. Scoped per book so one bad
// cover URL can't take down the whole scene the way it did before.
export default class ImageLoadBoundary extends Component<ImageLoadBoundaryProps, ImageLoadBoundaryState> {
  state: ImageLoadBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
