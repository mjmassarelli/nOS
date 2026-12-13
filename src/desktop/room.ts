import * as THREE from 'three';
import type { Engine } from '../engine';

/** Builds the desktop's room: floor, a curved wall of light ribs and a few floating shapes. Returns a cleanup. */
export function buildRoom(engine: Engine): () => void {
  const root = new THREE.Group();
  root.name = 'nos-room';
  engine.scene.add(root);
  const scene = root;
  engine.scene.background = new THREE.Color(0x0b0f1a);
  engine.scene.fog = new THREE.Fog(0x0b0f1a, 30, 70);

  scene.add(new THREE.HemisphereLight(0x9fb8ff, 0x1a1020, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(8, 16, 10);
  scene.add(key);

  // Floor with a subtle grid on top.
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(40, 64),
    new THREE.MeshStandardMaterial({ color: 0x141a2b, roughness: 0.85, metalness: 0.1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const grid = new THREE.GridHelper(80, 80, 0x3b4f8a, 0x1e2742);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.45;
  grid.position.y = 0.01;
  scene.add(grid);

  // Curved back wall made of glowing vertical ribs.
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0x1b2440,
    emissive: 0x2a3d7a,
    emissiveIntensity: 0.35,
  });
  const ribGeo = new THREE.BoxGeometry(0.15, 14, 0.15);
  const radius = 22;
  for (let i = -12; i <= 12; i++) {
    const a = (i / 12) * (Math.PI * 0.6);
    const rib = new THREE.Mesh(ribGeo, ribMat);
    rib.position.set(Math.sin(a) * radius, 7, -Math.cos(a) * radius);
    scene.add(rib);
  }

  // A few floating accent shapes for depth.
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x6c8cff,
    emissive: 0x3050c0,
    emissiveIntensity: 0.6,
    roughness: 0.3,
  });
  const accents: THREE.Mesh[] = [];
  const shapes = [
    new THREE.IcosahedronGeometry(0.6),
    new THREE.TorusGeometry(0.5, 0.15, 16, 48),
    new THREE.OctahedronGeometry(0.55),
  ];
  shapes.forEach((g, i) => {
    const m = new THREE.Mesh(g, accentMat);
    m.position.set(-10 + i * 10, 1.2 + i * 0.4, -14 + (i % 2) * 3);
    scene.add(m);
    accents.push(m);
  });

  const offFrame = engine.onFrame((_delta, t) => {
    accents.forEach((m, i) => {
      m.rotation.x = t * 0.3 + i;
      m.rotation.y = t * 0.5 + i;
      m.position.y = 1.4 + i * 0.4 + Math.sin(t + i) * 0.25;
    });
  });

  return () => {
    offFrame();
    engine.scene.remove(root);
    root.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
  };
}
