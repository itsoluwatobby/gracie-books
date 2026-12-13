type GroundPlantProps = {
  position: [number, number, number];
  scale?: number;
};

// A simple procedural potted plant — no reason every corner of the store needs
// to be bare floor and shelving.
export default function GroundPlant({ position, scale = 1 }: GroundPlantProps) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.16, 0.13, 0.3, 12]} />
        <meshStandardMaterial color="#9a5b3c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.28, 10, 10]} />
        <meshStandardMaterial color="#2f6b3a" roughness={0.8} />
      </mesh>
      <mesh position={[0.1, 0.72, 0.05]}>
        <sphereGeometry args={[0.17, 10, 10]} />
        <meshStandardMaterial color="#357a42" roughness={0.8} />
      </mesh>
      <mesh position={[-0.12, 0.68, -0.08]}>
        <sphereGeometry args={[0.15, 10, 10]} />
        <meshStandardMaterial color="#285c32" roughness={0.8} />
      </mesh>
    </group>
  );
}
