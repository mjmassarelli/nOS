import type { Desktop } from './index';

/** Opens a welcome window so the desktop isn't empty on first load. Apps live in the dock. */
export function openWelcomeWindows(desktop: Desktop): void {
  const welcome = document.createElement('div');
  welcome.className = 'nos-welcome';
  welcome.innerHTML = `
    <h2>Welcome to nOS</h2>
    <p>Every window here is real HTML floating in a 3D room.</p>
    <ul>
      <li><b>Drag empty space</b> to orbit, <b>scroll</b> to zoom, <b>right-drag</b> to pan.</li>
      <li><b>Drag a title bar</b> to move a window.</li>
      <li><b>Click</b> a window to focus it, <b>×</b> to close it.</li>
      <li>Open <b>Notes</b>, <b>Clock</b> and <b>Files</b> from the <b>dock</b> below.</li>
    </ul>
    <label>Try typing: <input type="text" placeholder="Inputs work too" /></label>`;
  desktop.windows.open({ title: 'Welcome', width: 520, height: 340, content: welcome });
}
