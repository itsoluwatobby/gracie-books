import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Text } from '@react-three/drei';
import { PageRoutes } from '../../utils/pageRoutes';

// Small deterministic PRNG so a shelf's book-spine layout stays identical across
// re-renders/scrolls without needing React state — same genre always looks the same.
function mulberry32(seed: number) {
  return function random() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

// Muted, library-like palette — kept deliberately restrained rather than
// rainbow-bright so the shelves read as tasteful, not like a toy box.
const SPINE_COLORS = ['#1e3a8a', '#1d6ded', '#8b5e3c', '#6b4226', '#7c2d12', '#166534', '#92400e', '#374151', '#9ca3af'];

// A banner accent per genre, picked deterministically so the same genre always
// gets the same color rather than reshuffling on every render.
const BANNER_COLORS = ['#1d6ded', '#b45309', '#166534', '#9d174d', '#4338ca'];

const SHELF_WIDTH = 2.6;
const SHELF_HEIGHT = 2.4;
const SHELF_DEPTH = 0.5;
const BOARD_YS = [0, 0.78, 1.56, 2.34];

type SpineRun = { width: number; height: number; color: string; x: number }[];

const buildSpineRun = (seed: number, levelWidth: number): SpineRun => {
  const random = mulberry32(seed);
  const run: SpineRun = [];
  let used = 0;
  const margin = 0.08;
  const usable = levelWidth - margin * 2;
  while (used < usable - 0.1) {
    const width = 0.09 + random() * 0.1;
    if (used + width > usable) break;
    const height = 0.55 + random() * 0.22;
    const color = SPINE_COLORS[Math.floor(random() * SPINE_COLORS.length)];
    run.push({ width, height, color, x: -usable / 2 + used + width / 2 });
    used += width + 0.012;
  }
  return run;
};

type GenreShelfProps = {
  genre: string;
  position: [number, number, number];
  facing: 'left' | 'right';
};

export default function GenreShelf({ genre, position, facing }: GenreShelfProps) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const seed = useMemo(() => hashString(genre), [genre]);
  const bannerColor = BANNER_COLORS[Math.abs(seed) % BANNER_COLORS.length];

  const levels = useMemo(
    () => BOARD_YS.slice(0, -1).map((y, i) => ({
      y: y + 0.08,
      run: buildSpineRun(seed + i * 97, SHELF_WIDTH - 0.16),
    })),
    [seed],
  );

  // The shelf is modeled facing local +Z; rotate the whole group so its open
  // face (where the book spines are) points toward the central aisle instead
  // of out into the wall.
  const faceRotationY = facing === 'right' ? -Math.PI / 2 : Math.PI / 2;

  return (
    <group
      position={position}
      rotation={[0, faceRotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        navigate(`${PageRoutes.genres}?genre=${encodeURIComponent(genre)}`);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Frame: two side panels + back panel */}
      <mesh position={[-SHELF_WIDTH / 2, SHELF_HEIGHT / 2, 0]} castShadow={false}>
        <boxGeometry args={[0.08, SHELF_HEIGHT, SHELF_DEPTH]} />
        <meshStandardMaterial color={hovered ? '#a1673f' : '#8b5e3c'} roughness={0.8} />
      </mesh>
      <mesh position={[SHELF_WIDTH / 2, SHELF_HEIGHT / 2, 0]} castShadow={false}>
        <boxGeometry args={[0.08, SHELF_HEIGHT, SHELF_DEPTH]} />
        <meshStandardMaterial color={hovered ? '#a1673f' : '#8b5e3c'} roughness={0.8} />
      </mesh>
      <mesh position={[0, SHELF_HEIGHT / 2, -SHELF_DEPTH / 2 + 0.02]}>
        <boxGeometry args={[SHELF_WIDTH, SHELF_HEIGHT, 0.04]} />
        <meshStandardMaterial color="#6b4226" roughness={0.9} />
      </mesh>

      {/* Horizontal boards */}
      {BOARD_YS.map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[SHELF_WIDTH, 0.06, SHELF_DEPTH]} />
          <meshStandardMaterial color={hovered ? '#a1673f' : '#8b5e3c'} roughness={0.8} />
        </mesh>
      ))}

      {/* Book spines per level */}
      {levels.map(({ y, run }, levelIndex) => (
        <group key={levelIndex} position={[0, y, SHELF_DEPTH / 2 - 0.18]}>
          {run.map((spine, i) => (
            <mesh key={i} position={[spine.x, spine.height / 2, 0]}>
              <boxGeometry args={[spine.width, spine.height, 0.26]} />
              <meshStandardMaterial color={spine.color} roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Shop-sign banner: a hanging rod with a colored backing plate so each
          genre reads as actual signage rather than floating text. */}
      <mesh position={[0, SHELF_HEIGHT + 0.58, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, SHELF_WIDTH * 0.7, 6]} />
        <meshStandardMaterial color="#2b2b2b" />
      </mesh>
      <mesh position={[0, SHELF_HEIGHT + 0.32, -0.01]}>
        <boxGeometry args={[SHELF_WIDTH * 0.68, 0.46, 0.02]} />
        <meshStandardMaterial color={bannerColor} roughness={0.6} />
      </mesh>
      <Text
        position={[0, SHELF_HEIGHT + 0.32, 0.015]}
        fontSize={0.24}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {genre}
      </Text>
    </group>
  );
}
