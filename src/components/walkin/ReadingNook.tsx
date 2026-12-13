import { DoubleSide } from 'three';

type ReadingNookProps = {
  position: [number, number, number];
  // Mirrors the nook so it can sit on either side of the aisle facing inward.
  facing: 'left' | 'right';
};

// A small "pause" moment along the walk — a cozy corner rather than just more
// shelving, so the aisle doesn't feel like an endless corridor of books.
export default function ReadingNook({ position, facing }: ReadingNookProps) {
  const mirror = facing === 'right' ? -1 : 1;

  return (
    <group position={position} rotation={[0, facing === 'right' ? Math.PI : 0, 0]}>
      {/* Rug */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.3, 24]} />
        <meshStandardMaterial color="#8a2f3a" roughness={1} />
      </mesh>

      {/* Armchair */}
      <group position={[0, 0, 0.3]}>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.7, 0.16, 0.65]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.55, -0.28]}>
          <boxGeometry args={[0.7, 0.6, 0.12]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.7} />
        </mesh>
        <mesh position={[-0.33, 0.4, 0]}>
          <boxGeometry args={[0.1, 0.3, 0.6]} />
          <meshStandardMaterial color="#17296b" roughness={0.7} />
        </mesh>
        <mesh position={[0.33, 0.4, 0]}>
          <boxGeometry args={[0.1, 0.3, 0.6]} />
          <meshStandardMaterial color="#17296b" roughness={0.7} />
        </mesh>
        {[-0.28, 0.28].flatMap((x) => [-0.25, 0.25].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.08, z]}>
            <cylinderGeometry args={[0.03, 0.03, 0.16, 6]} />
            <meshStandardMaterial color="#3b2518" />
          </mesh>
        )))}
      </group>

      {/* Side table with a small stack of books */}
      <group position={[0.75 * mirror, 0, -0.1]}>
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.03, 16]} />
          <meshStandardMaterial color="#6b4226" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.19, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.38, 8]} />
          <meshStandardMaterial color="#6b4226" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.41, 0]}>
          <boxGeometry args={[0.16, 0.025, 0.12]} />
          <meshStandardMaterial color="#1d6ded" />
        </mesh>
        <mesh position={[0.01, 0.435, 0]}>
          <boxGeometry args={[0.15, 0.025, 0.11]} />
          <meshStandardMaterial color="#8b5e3c" />
        </mesh>
      </group>

      {/* Floor lamp */}
      <group position={[-0.85 * mirror, 0, -0.55]}>
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 1.3, 6]} />
          <meshStandardMaterial color="#2b2b2b" />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <coneGeometry args={[0.22, 0.28, 16, 1, true]} />
          <meshStandardMaterial color="#fdf0d5" side={DoubleSide} />
        </mesh>
        <pointLight position={[0, 1.25, 0]} intensity={0.8} distance={3} color="#ffd98a" />
      </group>
    </group>
  );
}
