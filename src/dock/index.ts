import type { AppDefinition } from '../apps';
import './dock.css';

/** The parts of the desktop's window manager the dock relies on. */
export interface DockWindowHandle {
  id: string;
  title: string;
  focus(): void;
  close(): void;
  onClose(cb: () => void): void;
}
export interface DockWindowManager {
  open(options: {
    title: string;
    width?: number;
    height?: number;
    content: (container: HTMLElement) => void | (() => void);
    position?: { x: number; y: number; z: number };
  }): DockWindowHandle;
  focused?: DockWindowHandle | null;
  on(event: 'change', cb: () => void): void;
}

/**
 * A floating dock along the bottom of the screen. Clicking an icon opens the app
 * in a 3D window, or focuses it if it is already open (one window per app).
 */
export interface DockOptions {
  /** Where to put a newly opened app window. `index` counts apps already open. */
  placeWindow?: (index: number) => { x: number; y: number; z: number } | undefined;
}

export function createDock(root: HTMLElement, windows: DockWindowManager, apps: AppDefinition[], options: DockOptions = {}) {
  const dock = document.createElement('nav');
  dock.className = 'nos-dock';
  dock.setAttribute('aria-label', 'Dock');
  const running = new Map<string, DockWindowHandle>();
  const buttons = new Map<string, HTMLButtonElement>();

  const refresh = () => {
    for (const [id, button] of buttons) {
      const handle = running.get(id);
      button.classList.toggle('running', !!handle);
      button.classList.toggle('focused', !!handle && windows.focused?.id === handle.id);
    }
  };

  for (const app of apps) {
    const button = document.createElement('button');
    button.className = 'nos-dock-item';
    button.title = app.title;
    button.setAttribute('aria-label', app.title);
    button.innerHTML = `<span class="nos-dock-icon"></span><span class="nos-dock-label"></span><span class="nos-dock-dot"></span>`;
    button.querySelector('.nos-dock-icon')!.textContent = app.icon;
    button.querySelector('.nos-dock-label')!.textContent = app.title;
    button.addEventListener('click', () => {
      const existing = running.get(app.id);
      if (existing) {
        existing.focus();
        return;
      }
      button.classList.remove('bounce');
      void button.offsetWidth; // restart animation
      button.classList.add('bounce');
      const handle = windows.open({
        title: app.title,
        position: options.placeWindow?.(running.size),
        width: app.width,
        height: app.height,
        content: (body) => {
          body.classList.add('nos-app-host');
          const container = document.createElement('div');
          body.append(container);
          return app.mount(container);
        },
      });
      running.set(app.id, handle);
      handle.onClose(() => {
        running.delete(app.id);
        refresh();
      });
      refresh();
    });
    buttons.set(app.id, button);
    dock.append(button);
  }

  windows.on('change', refresh);
  root.append(dock);
  return { element: dock, refresh };
}
