import { DoubleSide } from 'three';

type PendantLightProps = {
  position: [number, number, number];
};

// Gives the aisle's point lights an actual visible fixture instead of light
// seemingly coming from nowhere — a thin cord down from the open ceiling to a
// warm-glowing bulb. The point light itself still lives in StoreEnvironment;
// this is purely the decorative fixture around it.
export default function PendantLight({ position }: PendantLightProps) {
  const [x, y, z] = position;
  const cordTop = y + 1.1;

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, (cordTop + y) / 2, 0]}>
        <cylinderGeometry args={[0.015, 0.015, cordTop - y, 6]} />
        <meshStandardMaterial color="#2b2b2b" />
      </mesh>
      <mesh position={[0, y - 0.08, 0]}>
        <coneGeometry args={[0.16, 0.14, 16, 1, true]} />
        <meshStandardMaterial color="#1e293b" side={DoubleSide} />
      </mesh>
      <mesh position={[0, y - 0.16, 0]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshStandardMaterial color="#fff3d6" emissive="#ffd98a" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}
