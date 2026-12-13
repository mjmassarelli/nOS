import * as THREE from 'three';
import type { Engine } from './engine';

/**
 * Temporary starter scene: lights, a floor grid and a floating nOS logo.
 * Replace or extend as the desktop, dock and apps land.
 */
export function mountPlaceholderScene(engine: Engine): void {
  const { scene } = engine;

  scene.add(new THREE.HemisphereLight(0x9fb6ff, 0x0b1020, 1.2));
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(5, 8, 4);
  scene.add(key);

  const grid = new THREE.GridHelper(60, 60, 0x2a3a66, 0x141c33);
  scene.add(grid);

  const logo = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.2, 0),
    new THREE.MeshStandardMaterial({
      color: 0x6ee7ff,
      emissive: 0x0e3a52,
      metalness: 0.3,
      roughness: 0.25,
      flatShading: true,
    }),
  );
  logo.position.y = 1.8;
  scene.add(logo);

  engine.onFrame((delta, elapsed) => {
    logo.rotation.y += delta * 0.6;
    logo.rotation.x += delta * 0.25;
    logo.position.y = 1.8 + Math.sin(elapsed * 1.5) * 0.15;
  });
}
