import * as THREE from 'three';
import { CSS3DRenderer } from 'three/addons/renderers/CSS3DRenderer.js';
import type { Engine } from '../engine';
import { buildRoom } from './room';
import { WindowManager } from './windows';
import './desktop.css';

export { WindowManager } from './windows';
export type { OpenWindowOptions, WindowContent, WindowHandle } from './windows';

export interface Desktop {
  windows: WindowManager;
  dispose(): void;
}

/**
 * Turns the engine's scene into the nOS desktop: a room in WebGL, plus a CSS3D
 * layer on top that holds real HTML windows. Empty space falls through to the
 * engine's OrbitControls (drag to orbit, scroll to zoom, right-drag to pan).
 */
export function createDesktop(engine: Engine): Desktop {
  const { scene, camera, controls, container } = engine;
  container.classList.add('nos-desktop');

  const disposeRoom = buildRoom(engine);
  camera.position.set(0, 5, 12);
  controls.target.set(0, 4.2, 0);
  controls.maxDistance = 30;
  controls.update();

  const cssScene = new THREE.Scene();
  const css = new CSS3DRenderer();
  css.domElement.className = 'nos-desktop__css';
  container.appendChild(css.domElement);

  const windows = new WindowManager(cssScene, camera, container);

  const offResize = engine.onResize((w, h) => css.setSize(w, h));
  css.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
  // Runs after controls.update(), so the HTML layer matches the WebGL frame.
  const offFrame = engine.onFrame(() => {
    windows.update();
    css.render(cssScene, camera);
  });

  return {
    windows,
    dispose() {
      offFrame();
      offResize();
      windows.list().forEach((w) => w.close());
      css.domElement.remove();
      disposeRoom();
      scene.remove(cssScene);
      container.classList.remove('nos-desktop');
    },
  };
}
