import { Text } from '@react-three/drei';
import PendantLight from './PendantLight';

const FLOOR_WIDTH = 9;

type StoreEnvironmentProps = {
  startZ: number;
  endZ: number;
  storeName: string;
  lightZs: number[];
};

// Floor, walls, entrance signage and lighting. No dynamic shadows — they're one
// of the most expensive things a WebGL scene can do, and a plain bookstore
// interior reads perfectly well with just warm point lights and flat materials.
export default function StoreEnvironment({ startZ, endZ, storeName, lightZs }: StoreEnvironmentProps) {
  const length = startZ - endZ + 6;
  const centerZ = (startZ + endZ) / 2;

  return (
    <group>
      <ambientLight intensity={0.55} color="#fdf6ec" />
      <directionalLight position={[4, 8, 6]} intensity={0.4} color="#ffffff" />
      {lightZs.map((z) => (
        <group key={z}>
          <pointLight position={[0, 2.6, z]} intensity={0.9} distance={6} color="#ffdfb0" />
          <PendantLight position={[0, 2.6, z]} />
        </group>
      ))}

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, centerZ]}>
        <planeGeometry args={[FLOOR_WIDTH, length]} />
        <meshStandardMaterial color="#e7ecf5" roughness={0.95} />
      </mesh>

      {/* Side walls */}
      <mesh position={[-FLOOR_WIDTH / 2, 2.6, centerZ]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[length, 5.2]} />
        <meshStandardMaterial color="#faf7f2" roughness={1} />
      </mesh>
      <mesh position={[FLOOR_WIDTH / 2, 2.6, centerZ]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[length, 5.2]} />
        <meshStandardMaterial color="#faf7f2" roughness={1} />
      </mesh>

      {/* Back wall, behind the featured table */}
      <mesh position={[0, 2.6, endZ - 3]} rotation={[0, 0, 0]}>
        <planeGeometry args={[FLOOR_WIDTH, 5.2]} />
        <meshStandardMaterial color="#1e3a8a" roughness={1} />
      </mesh>

      {/* Entrance signage — default Text orientation faces +Z, which is exactly
          where the camera starts (looking toward -Z into the store), so no
          extra rotation is needed here. Kept low enough and far enough back to
          actually sit inside the camera's view cone from its starting position. */}
      <Text
        position={[0, 2.9, startZ - 6]}
        fontSize={0.3}
        color="#1d6ded"
        anchorX="center"
        anchorY="middle"
        maxWidth={6}
      >
        {storeName}
      </Text>
      <Text
        position={[0, 2.5, startZ - 6]}
        fontSize={0.12}
        color="#6b7280"
        anchorX="center"
        anchorY="middle"
        maxWidth={4.5}
        textAlign="center"
        lineHeight={1.4}
      >
        Scroll to walk through the store — move your mouse (or tilt your phone) to look around
      </Text>
    </group>
  );
}
