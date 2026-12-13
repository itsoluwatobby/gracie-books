import { useMemo } from 'react';
import { ScrollControls } from '@react-three/drei';
import CameraRig, { Waypoint } from './CameraRig';
import StoreEnvironment from './StoreEnvironment';
import GenreShelf from './GenreShelf';
import FeaturedDisplay from './FeaturedDisplay';
import GroundPlant from './GroundPlant';
import ReadingNook from './ReadingNook';

export const EYE_HEIGHT = 1.6;
export const START_Z = 6;
const AISLE_HALF_WIDTH = 3.2;
const SHELF_SPACING = 5;
const FIRST_SHELF_Z = 0;
// Capped so the walkthrough stays a brisk, well-paced minute rather than a slog —
// also keeps total scene weight (shelf geometry + text) predictable and light.
const MAX_GENRES = 8;

type BookstoreSceneProps = {
  genres: string[];
  books: Book[];
  storeName: string;
  progressBarRef: React.RefObject<HTMLDivElement>;
  onSelectFeaturedBook: (book: Book) => void;
};

export default function BookstoreScene({ genres, books, storeName, progressBarRef, onSelectFeaturedBook }: BookstoreSceneProps) {
  const shownGenres = genres.slice(0, MAX_GENRES);
  const slotCount = Math.max(1, Math.ceil(shownGenres.length / 2));

  const slotZs = useMemo(
    () => Array.from({ length: slotCount }, (_, i) => FIRST_SHELF_Z - i * SHELF_SPACING),
    [slotCount],
  );
  const lastShelfZ = slotZs[slotZs.length - 1] ?? FIRST_SHELF_Z;
  const tableZ = lastShelfZ - SHELF_SPACING - 1.5;
  const endZ = tableZ - 3.5;

  const waypoints: Waypoint[] = useMemo(() => {
    const points: Waypoint[] = [
      { position: [0, EYE_HEIGHT, START_Z], lookAt: [0, EYE_HEIGHT, START_Z - 6] },
    ];
    slotZs.forEach((z, i) => {
      // A gentle alternating sideways glance toward each shelf pair — enough to
      // feel alive while walking, not enough to be disorienting on a phone.
      const glance = i % 2 === 0 ? 0.5 : -0.5;
      points.push({ position: [0, EYE_HEIGHT, z], lookAt: [glance, EYE_HEIGHT - 0.1, z - 4] });
    });
    // Looking at book height (~1.3, where the featured covers actually sit),
    // not the table surface — otherwise the final shot is just a close-up of
    // the tabletop edge with the books and heading cropped out of frame.
    points.push({ position: [0, EYE_HEIGHT, tableZ + 6], lookAt: [0, 1.3, tableZ] });
    // Stops short of the table rather than passing it — overshooting would mean
    // looking backward at the end, flipping the whole scene into view from
    // behind (and mirroring all the text labels in the process).
    points.push({ position: [0, EYE_HEIGHT, tableZ + 4], lookAt: [0, 1.3, tableZ] });
    return points;
  }, [slotZs, tableZ]);

  const lightZs = useMemo(() => [START_Z - 2, ...slotZs, tableZ], [slotZs, tableZ]);

  // A pause in the walk before arriving at the table — sized to fit in the gap
  // that's always left between the last shelf and the featured display.
  const nookZ = lastShelfZ - SHELF_SPACING / 2 - 1;

  return (
    <ScrollControls pages={slotCount + 2.5} damping={0.2}>
      <CameraRig waypoints={waypoints} progressBarRef={progressBarRef} />

      <StoreEnvironment startZ={START_Z} endZ={endZ} storeName={storeName} lightZs={lightZs} />

      {/* Flanking the entrance for a welcoming first impression */}
      <GroundPlant position={[-AISLE_HALF_WIDTH + 0.4, 0, START_Z - 2]} />
      <GroundPlant position={[AISLE_HALF_WIDTH - 0.4, 0, START_Z - 2]} />

      {slotZs.map((z, i) => {
        const leftGenre = shownGenres[i * 2];
        const rightGenre = shownGenres[i * 2 + 1];
        return (
          <group key={z}>
            {leftGenre && (
              <GenreShelf genre={leftGenre} position={[-AISLE_HALF_WIDTH, 0, z]} facing="left" />
            )}
            {rightGenre && (
              <GenreShelf genre={rightGenre} position={[AISLE_HALF_WIDTH, 0, z]} facing="right" />
            )}
            {/* A plant between alternating shelf pairs so the aisle floor isn't bare —
                off to one side, never on the camera's own path down the centerline. */}
            {i % 2 === 1 && (
              <GroundPlant
                position={[i % 4 === 1 ? -1.4 : 1.4, 0, z + SHELF_SPACING / 2]}
                scale={0.85}
              />
            )}
          </group>
        );
      })}

      <ReadingNook position={[-AISLE_HALF_WIDTH + 1.1, 0, nookZ]} facing="left" />

      <FeaturedDisplay books={books} position={[0, 0, tableZ]} onSelect={onSelectFeaturedBook} />
    </ScrollControls>
  );
}
