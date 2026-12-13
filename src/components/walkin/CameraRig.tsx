import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';
import * as THREE from 'three';

export type Waypoint = {
  position: [number, number, number];
  lookAt: [number, number, number];
};

type CameraRigProps = {
  waypoints: Waypoint[];
  // A ref rather than React state: this updates every frame, and driving it
  // through setState would trigger a React re-render per frame, fighting the
  // WebGL render loop. Mutating the DOM node directly costs nothing.
  progressBarRef?: React.RefObject<HTMLDivElement>;
};

// Drives the camera along a smooth spline through the store, keyed to scroll
// progress (0 -> 1). No manual controls needed — this is the whole "guided
// walkthrough" instead of free first-person movement.
export default function CameraRig({ waypoints, progressBarRef }: CameraRigProps) {
  const scroll = useScroll();
  const { camera } = useThree();
  const lookAtTarget = useRef(new THREE.Vector3(...waypoints[0].lookAt));

  const positionCurve = useMemo(
    () => new THREE.CatmullRomCurve3(waypoints.map((w) => new THREE.Vector3(...w.position)), false, 'catmullrom', 0.25),
    [waypoints],
  );
  const lookAtCurve = useMemo(
    () => new THREE.CatmullRomCurve3(waypoints.map((w) => new THREE.Vector3(...w.lookAt)), false, 'catmullrom', 0.25),
    [waypoints],
  );

  useFrame((_, delta) => {
    const t = THREE.MathUtils.clamp(scroll.offset, 0, 1);
    const targetPos = positionCurve.getPointAt(t);
    const targetLookAt = lookAtCurve.getPointAt(t);

    // damp = frame-rate-independent smoothing, so motion stays silky regardless
    // of device refresh rate instead of a fixed-fraction lerp per frame.
    const smoothing = 3.2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.x, smoothing, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.y, smoothing, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.z, smoothing, delta);

    lookAtTarget.current.x = THREE.MathUtils.damp(lookAtTarget.current.x, targetLookAt.x, smoothing, delta);
    lookAtTarget.current.y = THREE.MathUtils.damp(lookAtTarget.current.y, targetLookAt.y, smoothing, delta);
    lookAtTarget.current.z = THREE.MathUtils.damp(lookAtTarget.current.z, targetLookAt.z, smoothing, delta);
    camera.lookAt(lookAtTarget.current);
    // Other components (notably drei's <Html>) run their own useFrame to project
    // 3D positions to screen space using the camera's matrix — without forcing
    // this update now, they can read last frame's stale matrix since useFrame
    // callbacks run in registration order, not a guaranteed camera-first order.
    camera.updateMatrixWorld();

    if (progressBarRef?.current) {
      progressBarRef.current.style.width = `${t * 100}%`;
    }
  });

  return null;
}
