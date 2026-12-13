import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export type FrameCallback = (delta: number, elapsed: number) => void;

/**
 * Shared Three.js core: renderer, scene, camera, controls, resize handling and
 * the render loop. Features mount into `scene` and register per-frame work with
 * `onFrame` instead of running their own loops.
 */
export interface Engine {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  container: HTMLElement;
  onFrame(callback: FrameCallback): () => void;
  onResize(callback: (width: number, height: number) => void): () => void;
  start(): void;
}

export function createEngine(container: HTMLElement): Engine {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070f);
  scene.fog = new THREE.Fog(0x05070f, 18, 48);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  camera.position.set(0, 3, 10);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 1.5, 0);
  controls.minDistance = 3;
  controls.maxDistance = 25;
  controls.maxPolarAngle = Math.PI * 0.49;

  const frameCallbacks = new Set<FrameCallback>();
  const resizeCallbacks = new Set<(w: number, h: number) => void>();

  const resize = () => {
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    resizeCallbacks.forEach((cb) => cb(width, height));
  };
  window.addEventListener('resize', resize);
  resize();

  const timer = new THREE.Timer();

  return {
    renderer,
    scene,
    camera,
    controls,
    container,
    onFrame(callback) {
      frameCallbacks.add(callback);
      return () => frameCallbacks.delete(callback);
    },
    onResize(callback) {
      resizeCallbacks.add(callback);
      return () => resizeCallbacks.delete(callback);
    },
    start() {
      renderer.setAnimationLoop((time) => {
        timer.update(time);
        const delta = timer.getDelta();
        const elapsed = timer.getElapsed();
        controls.update(delta);
        frameCallbacks.forEach((cb) => cb(delta, elapsed));
        renderer.render(scene, camera);
      });
    },
  };
}
