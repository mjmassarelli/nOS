import './style.css';
import { createEngine } from './engine';
import { createDesktop } from './desktop';
import { openWelcomeWindows } from './desktop/welcome';
import { apps } from './apps';
import { createDock } from './dock';
import { placeInView } from './dock/placement';

const container = document.querySelector<HTMLDivElement>('#app');
if (!container) throw new Error('#app container not found');

const engine = createEngine(container);
const desktop = createDesktop(engine);
openWelcomeWindows(desktop);
createDock(document.body, desktop.windows, apps, { placeWindow: placeInView(engine) });
engine.start();

const badge = document.createElement('div');
badge.className = 'nos-badge';
badge.textContent = `nOS v${__APP_VERSION__}`;
document.body.appendChild(badge);

// Handy for debugging in the browser console.
if (import.meta.env.DEV) Object.assign(window, { nos: engine, desktop });
