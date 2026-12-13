import { Component, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageRoutes } from '../../utils/pageRoutes';

type SceneErrorBoundaryProps = { children: ReactNode };
type SceneErrorBoundaryState = { hasError: boolean };

// A single WebGL hiccup (a bad texture, a driver quirk) shouldn't blank the whole
// page — R3F's own internal error boundary already tries to recover by remounting
// the scene, but if that fails too, this is the last line of defense.
export default class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Walk-in scene failed to render:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex items-center justify-center text-center px-6 bg-[#e7ecf5]">
          <div>
            <p className="text-lg font-semibold text-blue-900 mb-2">The 3D store couldn't load</p>
            <p className="text-gray-600 mb-4">Your browser or connection may not support it right now.</p>
            <Link to={PageRoutes.books} className="text-blue-700 underline">Browse Books instead</Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
