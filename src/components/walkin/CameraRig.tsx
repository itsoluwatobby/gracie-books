import { useEffect, useMemo, useRef } from 'react';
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

// How far you can look away from the scripted forward direction — generous
// enough to actually read a shelf you're passing, not so much that you can
// turn around and see the "wrong" side of the set.
const MAX_YAW = THREE.MathUtils.degToRad(55);
const MAX_PITCH = THREE.MathUtils.degToRad(18);

// Reused across frames instead of allocated fresh each time — this runs every
// frame, and per-frame allocations are exactly the kind of thing that causes
// GC pauses/jank in a render loop.
const lookDirection = new THREE.Vector3();
const lookEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const finalLookAt = new THREE.Vector3();

// Drives the camera along a smooth spline through the store, keyed to scroll
// progress (0 -> 1) — the "guided" part, no manual movement. Layered on top:
// a look-around offset from mouse position (desktop) or device tilt (mobile),
// so you can glance sideways at a shelf without derailing the walk itself.
export default function CameraRig({ waypoints, progressBarRef }: CameraRigProps) {
  const scroll = useScroll();
  const { camera } = useThree();
  const lookAtTarget = useRef(new THREE.Vector3(...waypoints[0].lookAt));

  const targetYaw = useRef(0);
  const targetPitch = useRef(0);
  const yawOffset = useRef(0);
  const pitchOffset = useRef(0);

  const positionCurve = useMemo(
    () => new THREE.CatmullRomCurve3(waypoints.map((w) => new THREE.Vector3(...w.position)), false, 'catmullrom', 0.25),
    [waypoints],
  );
  const lookAtCurve = useMemo(
    () => new THREE.CatmullRomCurve3(waypoints.map((w) => new THREE.Vector3(...w.lookAt)), false, 'catmullrom', 0.25),
    [waypoints],
  );

  useEffect(() => {
    // Desktop: look follows the cursor's position relative to the window center —
    // no click-and-drag needed, and since it's a passive mousemove (not a drag
    // gesture), it can never conflict with wheel-scrolling the walkthrough.
    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetYaw.current = -nx * MAX_YAW;
      targetPitch.current = -ny * MAX_PITCH;
    };

    // Mobile: tilt the device left/right to look around — a separate input
    // channel from touch-scrolling, so it doesn't fight the swipe-to-walk gesture.
    //
    // Two things made this feel way too sensitive: (1) it assumed everyone holds
    // their device at a fixed ~60° angle, which is wrong for most postures and
    // especially wrong on an iPad (usually held much flatter) — any mismatch
    // there reads as unwanted rotation before the person has tilted at all. (2)
    // raw tilt in degrees was amplified 1.4x with no deadzone, so ordinary hand
    // tremor (worse on a heavier iPad) constantly fed small "intentional" input.
    // Fix: calibrate whatever angle they're already holding it at as "center" on
    // the first reading, work in deltas from there, add a small deadzone, and
    // use a gentler multiplier so it takes a deliberate tilt to look fully aside.
    let baseGamma: number | null = null;
    let baseBeta: number | null = null;
    const TILT_DEADZONE = 2;
    const TILT_SENSITIVITY = 0.55;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      if (baseGamma === null || baseBeta === null) {
        baseGamma = e.gamma;
        baseBeta = e.beta;
        return;
      }

      let deltaGamma = e.gamma - baseGamma;
      let deltaBeta = e.beta - baseBeta;
      if (Math.abs(deltaGamma) < TILT_DEADZONE) deltaGamma = 0;
      if (Math.abs(deltaBeta) < TILT_DEADZONE) deltaBeta = 0;

      targetYaw.current = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(deltaGamma) * TILT_SENSITIVITY, -MAX_YAW, MAX_YAW);
      targetPitch.current = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(deltaBeta) * TILT_SENSITIVITY, -MAX_PITCH, MAX_PITCH);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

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

    // Ease the look-around offset toward whatever the mouse/tilt currently wants.
    yawOffset.current = THREE.MathUtils.damp(yawOffset.current, targetYaw.current, 4, delta);
    pitchOffset.current = THREE.MathUtils.damp(pitchOffset.current, targetPitch.current, 4, delta);

    // Rotate the scripted look direction by the offset, rather than overriding
    // it outright — the walkthrough's intended view is still the baseline, the
    // sideways glance is layered on top of it.
    lookDirection.subVectors(lookAtTarget.current, camera.position).normalize();
    lookEuler.set(pitchOffset.current, yawOffset.current, 0);
    lookDirection.applyEuler(lookEuler);
    finalLookAt.copy(camera.position).add(lookDirection);
    camera.lookAt(finalLookAt);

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
