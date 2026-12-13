import * as THREE from 'three';
import type { Engine } from '../engine';

// Mirrors the desktop's window arc (src/desktop/windows.ts) but a little closer to the
// viewer, so app windows open in front of the starter windows.
const ARC_CENTER_Z = 12;
const ARC_RADIUS = 10.4;
/** Angle off the view direction and height, for the 1st, 2nd, ... open app. */
const SLOTS = [
  { angle: -0.45, y: 3.4 },
  { angle: 0.45, y: 3.4 },
  { angle: 0, y: 7.4 },
  { angle: -0.45, y: 7.4 },
  { angle: 0.45, y: 7.4 },
];

/**
 * Returns a placement function that opens app windows where the camera is currently
 * looking, fanned out around the view so several apps don't stack exactly on top of each other.
 */
export function placeInView(engine: Engine) {
  const dir = new THREE.Vector3();
  return (index: number) => {
    engine.camera.getWorldDirection(dir);
    const facing = Math.atan2(dir.x, -dir.z);
    const slot = SLOTS[index % SLOTS.length];
    const angle = facing + slot.angle;
    return {
      x: Math.sin(angle) * ARC_RADIUS,
      y: slot.y,
      z: ARC_CENTER_Z - Math.cos(angle) * ARC_RADIUS,
    };
  };
}
