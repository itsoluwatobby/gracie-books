import { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { ArrowLeft, BookOpen, Compass, LoaderIcon, X, Star, ShoppingCart } from 'lucide-react';
import { MetaTags } from '../components/layout/OGgraph';
import useAuthContext from '../context/useAuthContext';
import useBooksContext from '../context/useBooksContext';
import useCartContext from '../context/useCartContext';
import { bookServices } from '../services';
import { helper } from '../utils/helper';
import { PageRoutes } from '../utils/pageRoutes';
import BookstoreScene, { EYE_HEIGHT, START_Z } from '../components/walkin/BookstoreScene';
import SceneErrorBoundary from '../components/walkin/SceneErrorBoundary';

// iOS 13+ Safari gates DeviceOrientationEvent behind an explicit permission
// prompt tied to a user gesture — it's simply not on the base type definitions.
type DeviceOrientationEventWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

// A dedicated, full-viewport route rather than a homepage embed: the heavy
// three.js/R3F payload is lazy-loaded (see the dynamic import in App.tsx) and
// only ever fetched by visitors who actually open this page, so it can never
// slow down the homepage or any other route.
export default function WalkInPage() {
  const { app } = useAuthContext() as AuthContextType;
  const { books, appState } = useBooksContext() as BookContextType;
  const { addToCart } = useCartContext();
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [needsTiltPermission, setNeedsTiltPermission] = useState(false);
  const genres = bookServices.getAllGenres(books);

  useEffect(() => {
    const DOE = DeviceOrientationEvent as DeviceOrientationEventWithPermission;
    if (typeof DOE.requestPermission === 'function') setNeedsTiltPermission(true);
  }, []);

  const handleEnableTilt = async () => {
    try {
      const DOE = DeviceOrientationEvent as DeviceOrientationEventWithPermission;
      const result = await DOE.requestPermission?.();
      if (result === 'granted') setNeedsTiltPermission(false);
    } catch {
      // Denied or unsupported — tilt look-around just won't activate, the
      // scripted walkthrough still works fine without it.
    }
  };

  return (
    <div className="fixed inset-0 bg-[#e7ecf5] overflow-hidden">
      <MetaTags
        title={`Walk Through Our Store — ${app.name}`}
        description={`Take a 3D walk through ${app.name}'s store — browse genres and featured books as if you were really here.`}
      />

      {/* Chrome overlay — deliberately minimal so it doesn't compete with the scene.
          Below ~640px, up to 3 buttons (Back / Enable Tilt / Browse Books) were
          being squeezed into one row as full-text pills with no room to breathe —
          they'd end up touching edge-to-edge or wrapping onto 3 lines. Collapsing
          to icon-only below that breakpoint keeps every button compact, tappable,
          and clearly separated regardless of how many are showing at once. */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-3 sm:p-4 pointer-events-none">
        <Link
          to={PageRoutes.home}
          title="Back"
          className="pointer-events-auto inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-sm text-blue-900 font-medium p-2.5 sm:px-4 sm:py-2 rounded-full shadow-md hover:bg-white transition-colors"
        >
          <ArrowLeft size={16} /> <span className="hidden sm:inline">Back</span>
        </Link>
        <div className="flex items-center gap-2">
          {needsTiltPermission && (
            <button
              onClick={handleEnableTilt}
              title="Enable Tilt to Look Around"
              className="pointer-events-auto inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-sm text-blue-900 font-medium p-2.5 sm:px-4 sm:py-2 rounded-full shadow-md hover:bg-white transition-colors"
            >
              <Compass size={16} /> <span className="hidden sm:inline">Enable Tilt to Look Around</span>
            </button>
          )}
          <Link
            to={PageRoutes.books}
            title="Browse All Books"
            className="pointer-events-auto inline-flex items-center gap-1.5 bg-blue-700 text-white font-medium p-2.5 sm:px-4 sm:py-2 rounded-full shadow-md hover:bg-blue-800 transition-colors"
          >
            <BookOpen size={16} /> <span className="hidden sm:inline">Browse All Books</span>
          </Link>
        </div>
      </div>

      {/* Scroll progress indicator, mutated directly by CameraRig every frame (no React re-renders) */}
      <div className="absolute bottom-0 left-0 right-0 z-10 h-1.5 bg-white/40">
        <div ref={progressBarRef} className="h-full bg-blue-600 transition-[width] duration-75" style={{ width: '0%' }} />
      </div>

      {appState?.isLoading ? (
        // The store layout (aisle length, shelf count, camera path) is computed once
        // from the full genre/book list — mounting the Canvas before that data has
        // actually arrived would bake in a degenerate zero-genre layout that never
        // gets a chance to recompute correctly afterward.
        <div className="absolute inset-0 flex items-center justify-center">
          <LoaderIcon className="rounded-full size-14 text-blue-700 animate-spin" />
        </div>
      ) : !books.length ? (
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <div>
            <p className="text-lg font-semibold text-blue-900 mb-2">The store is still being stocked</p>
            <p className="text-gray-600 mb-4">Check back soon, or browse the catalog directly.</p>
            <Link to={PageRoutes.books} className="text-blue-700 underline">Browse Books</Link>
          </div>
        </div>
      ) : (
        <SceneErrorBoundary>
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            camera={{ position: [0, EYE_HEIGHT, START_Z], fov: 60, near: 0.1, far: 100 }}
          >
            <color attach="background" args={['#cfe0f5']} />
            <fog attach="fog" args={['#cfe0f5', 12, 30]} />
            <Suspense fallback={null}>
              <BookstoreScene
                genres={genres}
                books={books}
                storeName={app.name}
                progressBarRef={progressBarRef}
                onSelectFeaturedBook={setSelectedBook}
              />
            </Suspense>
          </Canvas>
        </SceneErrorBoundary>
      )}

      {/* Featured-book info panel — a plain 2D overlay rather than a 3D-anchored
          popup, since drei's Html proved unreliable while the camera is moving. */}
      {selectedBook && (
        <div className="absolute inset-0 z-20 flex items-end sm:items-center justify-center bg-black/30" onClick={() => setSelectedBook(null)}>
          <div
            className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-sm p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedBook(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
            <h3 className="text-lg font-bold text-blue-900 pr-6">{selectedBook.title}</h3>
            <p className="text-sm text-gray-500 mt-0.5">by {selectedBook.authors?.join(', ') || 'Unknown author'}</p>
            {!!selectedBook.rating && (
              <div className="flex items-center gap-1 mt-2 text-sm text-amber-500">
                <Star size={14} fill="currentColor" />
                <span className="text-gray-700">{selectedBook.rating.toFixed(1)}</span>
              </div>
            )}
            <div className="text-2xl font-bold text-gray-900 mt-3">{helper.formatPrice(selectedBook.price)}</div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => {
                  addToCart(selectedBook, 1);
                  setSelectedBook(null);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-700 text-white font-medium px-4 py-2.5 rounded-lg hover:bg-blue-800 transition-colors"
              >
                <ShoppingCart size={16} /> Add to Cart
              </button>
              <Link
                to={`${PageRoutes.books}/${selectedBook.id}`}
                className="flex-1 inline-flex items-center justify-center bg-gray-100 text-gray-700 font-medium px-4 py-2.5 rounded-lg hover:bg-gray-200 transition-colors"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
