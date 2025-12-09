## Repository snapshot

- Stack: Electron + Vite + React + TypeScript
- Entry points:
  - Main (Electron): `electron/main.ts` (bundled to `dist-electron/main.js`)
  - Preload: `electron/preload.ts` (exposes a minimal `ipcRenderer` bridge)
  - Renderer root: `src/main.tsx` -> `src/App.tsx`

## Big-picture architecture & data flows

- This is a desktop app scaffolded with `vite-plugin-electron`. The build outputs are split:
  - Renderer assets -> `dist` (HTML, JS/CSS)
  - Electron main & preload -> `dist-electron`
- At runtime the main process (`electron/main.ts`) loads either the Vite dev server (when `VITE_DEV_SERVER_URL` env var is set) or `dist/index.html` in production.
- IPC pattern: `contextBridge` in `preload.ts` exposes `window.ipcRenderer` with `on/off/send/invoke` wrappers. Use that exact API shape when adding renderer<->main communication.

## Developer workflows (commands)

- Start dev (renderer + electron dev helper via Vite):
  - npm run dev (runs `vite`) — when working on UI only, run `vite` and open in browser.
- Build for release (bundles renderer + electron + produces installers):
  - npm run build (runs `tsc && vite build && electron-builder`)
- Preview built renderer locally:
  - npm run preview (vite preview)

Notes:
- `electron-builder.json5` defines packaging outputs (`dist` and `dist-electron` are included). The final installers appear under `release/${version}`.

## Project-specific conventions & patterns

- TypeScript + ESM: package.json uses `type: "module"`. Import paths use native ESM patterns (no CommonJS `require` except in the main file where `createRequire` is used).
- Do not rely on Node integration in renderer — all Electron APIs are available via `preload.mjs`/`preload.ts` contextBridge.
- Vite plugin config: `vite.config.ts` uses `vite-plugin-electron/simple`. Keep the `main` entry at `electron/main.ts` and the preload entry at `electron/preload.ts`.
- Build outputs expected by electron main: `dist` and `dist-electron`. Avoid adding other runtime output folders unless you update `electron/main.ts`.

## Files to inspect when making changes

- `electron/main.ts` — main process lifecycle, window creation, and how Vite dev server is detected.
- `electron/preload.ts` — contextBridge API contract for renderer code; any change here is a breaking API for renderer.
- `vite.config.ts` — controls build behavior for renderer/main/preload.
- `electron-builder.json5` — packaging targets and artifact names.
- `package.json` scripts — quick reference for dev/build/preview.

## Examples / Patterns (copyable snippets)

- Listen for a main-process message in renderer (already used in `src/main.tsx`):

  window.ipcRenderer.on('main-process-message', (_event, message) => {
    console.log(message)
  })

- Send a message from renderer to main (use `invoke` for request/response):

  const result = await window.ipcRenderer.invoke('some-channel', { payload: 123 })

When adding channels, document them in `electron/main.ts` and `electron/preload.ts` with a short comment.

## What an AI agent should avoid changing without human review

- Bumping Electron or electron-builder versions (packaging and native APIs can break on macOS/Windows).
- Changing the `contextBridge` surface in `preload.ts` — this is an API contract used by renderer code.
- Altering `electron-builder.json5` target names or `files` list without updating CI/release notes.

## Quick troubleshooting hints

- If renderer cannot find `window.ipcRenderer`, ensure `preload` script path is correct and `win.webPreferences.preload` points to `preload.mjs` (see `electron/main.ts`).
- During development, if the app opens a blank window, check `VITE_DEV_SERVER_URL` env var — the main process expects the dev server URL when running dev-mode electron.

---

If anything here is unclear or you want additional examples (unit tests, common PR patterns, or CI steps), tell me which area to expand and I'll iterate.
