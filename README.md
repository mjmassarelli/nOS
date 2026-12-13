# nOS

A 3D operating system demo that runs in the browser, built with [Vite](https://vite.dev), TypeScript and [Three.js](https://threejs.org).

**Live demo:** https://mjmassarelli.github.io/nOS/ (after the first deploy from `main`)

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm run build     # type-check and build to dist/
npm run preview   # serve the production build at http://localhost:4173/nOS/
```

## Project layout

```
index.html          entry HTML
public/             static files copied as-is (favicon, etc.)
src/
  main.ts           boots the engine and mounts features
  engine.ts         renderer, scene, camera, orbit controls, resize and render loop
  desktop/          3D room + HTML window manager (createDesktop, windows.open)
  style.css         global styles
vite.config.ts      Vite config (sets the GitHub Pages base path)
```

### Adding a feature

`createEngine()` returns a shared `Engine` with `scene`, `camera`, `renderer`, `controls` and `container`. Features should live in their own folder under `src/` (for example `src/desktop/`), export a `mount(engine)` function, and be called from `main.ts`. Use `engine.onFrame(cb)` for per-frame work and `engine.onResize(cb)` for extra renderers (such as `CSS3DRenderer`) rather than starting another animation loop. In dev builds the engine is exposed as `window.nos` for console debugging.

## Desktop and windows

`createDesktop(engine)` (in `src/desktop/`) builds the room and a `CSS3DRenderer` layer, and returns `{ windows, dispose }`. Open a window with real HTML inside:

```ts
const win = desktop.windows.open({
  title: 'Notes',
  width: 420, // CSS pixels
  height: 300,
  content: (body) => {
    body.textContent = 'Hello';
    return () => {/* optional cleanup, runs on close */};
  },
});
win.focus();
win.close();
desktop.windows.on('change', (wm) => console.log(wm.list(), wm.focused));
```

`content` can also be a ready-made `HTMLElement`. Drag a title bar to move a window across its own plane; clicking a window focuses it and nudges it forward.

## Deployment

`.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages on every push to `main`. One-time setup: in the repository go to **Settings → Pages** and set **Source** to **GitHub Actions**.

The production base path is `/nOS/`. To deploy elsewhere (for example a custom domain at the root), build with `VITE_BASE=/ npm run build`.

Pull requests run `.github/workflows/ci.yml`, which type-checks and builds.

## License

[MIT](LICENSE)
