import type { Desktop } from './index';

/** Opens a couple of starter windows so the desktop isn't empty on first load. */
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
    </ul>
    <label>Try typing: <input type="text" placeholder="Inputs work too" /></label>`;
  desktop.windows.open({ title: 'Welcome', width: 520, height: 340, content: welcome });

  desktop.windows.open({
    title: 'Clock',
    width: 320,
    height: 180,
    content: (body) => {
      body.classList.add('nos-clock');
      const tick = () => (body.textContent = new Date().toLocaleTimeString());
      tick();
      const timer = window.setInterval(tick, 1000);
      return () => window.clearInterval(timer);
    },
  });

  desktop.windows.open({
    title: 'Scratchpad',
    width: 420,
    height: 300,
    content: (body) => {
      const area = document.createElement('textarea');
      area.className = 'nos-scratchpad';
      area.value = 'Notes typed here stay put while you orbit around.';
      body.append(area);
    },
  });
}
