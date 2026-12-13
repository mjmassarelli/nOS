import * as THREE from 'three';
import { CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';

/** World units per CSS pixel. A 600px wide window is 6 units wide. */
export const PX = 0.01;

export type WindowContent = HTMLElement | ((body: HTMLElement) => void | (() => void));

export interface OpenWindowOptions {
  title: string;
  /** CSS pixels. Default 520. */
  width?: number;
  /** CSS pixels. Default 360. */
  height?: number;
  content: WindowContent;
  /** World position of the window centre. Defaults to the next slot on an arc. */
  position?: { x: number; y: number; z: number };
}

export interface WindowHandle {
  readonly id: string;
  readonly title: string;
  /** The element that holds the window's content. */
  readonly body: HTMLElement;
  focus(): void;
  close(): void;
  onClose(cb: () => void): void;
}

type ChangeListener = (wm: WindowManager) => void;

interface WindowRecord extends WindowHandle {
  object: CSS3DObject;
  el: HTMLElement;
  closed: boolean;
  closeCbs: Array<() => void>;
}

const FOCUS_NUDGE = 0.25;
/** Windows sit on an arc centred near the default camera, each facing that centre. */
const ARC_CENTER_Z = 12;
const ARC_RADIUS = 11;

export class WindowManager {
  private records = new Map<string, WindowRecord>();
  private listeners = new Set<ChangeListener>();
  private nextId = 1;
  private slot = 0;
  private focusedId: string | null = null;
  private tmpNormal = new THREE.Vector3();
  private tmpToCam = new THREE.Vector3();

  constructor(
    private scene: THREE.Scene,
    private camera: THREE.PerspectiveCamera,
    /** Element whose box matches the viewport, used to turn pointer coordinates into rays. */
    private surface: HTMLElement,
  ) {}

  get focused(): WindowHandle | null {
    return this.focusedId ? (this.records.get(this.focusedId) ?? null) : null;
  }

  list(): WindowHandle[] {
    return [...this.records.values()];
  }

  on(_event: 'change', cb: ChangeListener): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  open(opts: OpenWindowOptions): WindowHandle {
    const id = `win-${this.nextId++}`;
    const width = opts.width ?? 520;
    const height = opts.height ?? 360;

    const el = document.createElement('div');
    el.className = 'nos-window';
    el.dataset.windowId = id;
    el.style.width = `${width}px`;
    el.style.height = `${height}px`;

    const bar = document.createElement('div');
    bar.className = 'nos-window__bar';
    const title = document.createElement('span');
    title.className = 'nos-window__title';
    title.textContent = opts.title;
    const closeBtn = document.createElement('button');
    closeBtn.className = 'nos-window__close';
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', `Close ${opts.title}`);
    closeBtn.textContent = '×';
    bar.append(title, closeBtn);

    const body = document.createElement('div');
    body.className = 'nos-window__body';
    el.append(bar, body);

    const object = new CSS3DObject(el);
    object.scale.setScalar(PX);
    const pos = opts.position ?? this.nextSlot();
    object.position.set(pos.x, pos.y, pos.z);
    // Face the room's centre axis so windows form a gentle arc.
    object.lookAt(0, pos.y, ARC_CENTER_Z);
    this.scene.add(object);

    const closeCallbacks: Array<() => void> = [];
    let cleanup: void | (() => void) = undefined;
    if (typeof opts.content === 'function') cleanup = opts.content(body);
    else body.append(opts.content);
    if (cleanup) closeCallbacks.push(cleanup);

    const record: WindowRecord = {
      id,
      title: opts.title,
      body,
      el,
      object,
      closed: false,
      closeCbs: closeCallbacks,
      focus: () => this.focus(id),
      close: () => this.close(id),
      onClose: (cb) => closeCallbacks.push(cb),
    };
    this.records.set(id, record);

    // Keep pointer and wheel events inside the window from orbiting the camera.
    const stop = (e: Event) => e.stopPropagation();
    el.addEventListener('pointerdown', (e) => {
      stop(e);
      this.focus(id);
    });
    el.addEventListener('wheel', stop, { passive: true });
    closeBtn.addEventListener('pointerdown', stop);
    closeBtn.addEventListener('click', () => this.close(id));
    this.enableDrag(record, bar);

    this.focus(id);
    return record;
  }

  focus(id: string): void {
    const rec = this.records.get(id);
    if (!rec || this.focusedId === id) return;
    const prev = this.focusedId ? this.records.get(this.focusedId) : undefined;
    if (prev) {
      prev.el.classList.remove('is-focused');
      prev.object.translateZ(-FOCUS_NUDGE);
    }
    rec.el.classList.add('is-focused');
    rec.object.translateZ(FOCUS_NUDGE);
    this.focusedId = id;
    this.emit();
  }

  close(id: string): void {
    const rec = this.records.get(id);
    if (!rec || rec.closed) return;
    rec.closed = true;
    this.records.delete(id);
    this.scene.remove(rec.object);
    rec.el.remove();
    for (const cb of rec.closeCbs) cb();
    if (this.focusedId === id) {
      this.focusedId = null;
      const last = [...this.records.keys()].pop();
      if (last) {
        this.focus(last);
        return;
      }
    }
    this.emit();
  }

  /**
   * Call once per frame. Marks windows seen from behind so CSS can blank them,
   * since browsers don't reliably hide the back of a preserve-3d element.
   */
  update(): void {
    for (const rec of this.records.values()) {
      rec.object.getWorldDirection(this.tmpNormal);
      this.tmpToCam.subVectors(this.camera.position, rec.object.position);
      rec.el.classList.toggle('is-back', this.tmpNormal.dot(this.tmpToCam) < 0);
    }
  }

  private emit(): void {
    for (const cb of this.listeners) cb(this);
  }

  private nextSlot(): { x: number; y: number; z: number } {
    // Spread windows on an arc in front of the camera, two rows high.
    const i = this.slot++;
    const col = [0, -1, 1, -2, 2][i % 5];
    const row = Math.floor(i / 5) % 2;
    const angle = col * 0.5;
    return {
      x: Math.sin(angle) * ARC_RADIUS,
      y: 3.4 + row * 4.4,
      z: ARC_CENTER_Z - Math.cos(angle) * ARC_RADIUS,
    };
  }

  /** Drags a window across the plane it currently lies in. */
  private enableDrag(rec: WindowRecord, handle: HTMLElement): void {
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane();
    const hit = new THREE.Vector3();
    const offset = new THREE.Vector3();
    const ndc = new THREE.Vector2();
    let pointerId: number | null = null;

    const rayAt = (e: PointerEvent): boolean => {
      const rect = this.surface.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(ndc, this.camera);
      return raycaster.ray.intersectPlane(plane, hit) !== null;
    };

    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(rec.object.quaternion);
      plane.setFromNormalAndCoplanarPoint(normal, rec.object.position);
      if (!rayAt(e)) return;
      offset.copy(rec.object.position).sub(hit);
      pointerId = e.pointerId;
      handle.setPointerCapture(e.pointerId);
      rec.el.classList.add('is-dragging');
      e.preventDefault();
    });
    handle.addEventListener('pointermove', (e) => {
      if (e.pointerId !== pointerId || !rayAt(e)) return;
      const next = hit.add(offset);
      next.y = Math.max(next.y, (rec.el.offsetHeight * PX) / 2 + 0.05); // stay above the floor
      rec.object.position.copy(next);
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      pointerId = null;
      rec.el.classList.remove('is-dragging');
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }
}
