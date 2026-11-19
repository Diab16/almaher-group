# Phase 5: Installation and offline use

**Status:** in progress  
**Goal:** Make the production app installable and able to brand and export a fresh batch after its first successful online load.  
**Depends on:** Phase 4.

### Context to read

- `AGENTS.md`
- `docs/plan/README.md`
- `docs/plan/phase-05-pwa-and-offline.md`
- `docs/plan/phase-04-downloads-and-sharing.md#handoff-notes`
- `vite.config.js`
- `package.json`
- `src/main.js`
- `src/strings.js`
- `public/logos/almaher-logo-icon.png`

### Tasks

- [x] 5.1 Derive square 192px and 512px app icons and a padded maskable 512px icon from the supplied rectangular icon in `public/logos/`. Save them in `public/icons/`. Verify the artwork retains its proportions and fits the mask preview.
- [x] 5.2 Add `vite-plugin-pwa` to `package.json` and `package-lock.json`. Configure it in `vite.config.js` to emit a manifest with Arabic names from `src/strings.js`, Arabic language and RTL direction, standalone display, root start URL, brand colors, and icon references.
- [x] 5.3 In `vite.config.js`, configure service-worker generation and precaching for the app shell, built JS/CSS including the ZIP dependency, Cairo WOFF2, runtime logo, and icons. Verify the built assets appear in the cache after first load.
- [x] 5.4 In `src/main.js` and `src/strings.js`, expose an Arabic install action when the browser supplies an install prompt. Handle installation, dismissal, and standalone mode. Verify the action disappears once consumed and the batch form remains usable.
- [x] 5.5 Test an offline production reload and a fresh batch through JPEG and ZIP export. Inspect browser cache storage and record the browser, installation outcome, and offline results in this phase file.

### Acceptance criteria

A supported browser can install the app and launch it standalone. After the service worker takes control, an offline reload loads Cairo and the logo and can process newly selected photos. Cache storage contains app resources only.

### Verification

- [ ] Run `npm run build && test -s dist/manifest.webmanifest && test -s dist/sw.js && npm run preview`. Expect a generated manifest, service worker, and working preview.
- [ ] With a fresh browser profile on localhost or HTTPS, visit online, wait for the worker to activate, and reload. Inspect manifest names, icons, scope, and worker control. Install in a supported browser and launch from its icon.
- [x] Disable networking, reload, select a new photo, use a different Arabic name, and export a JPEG and ZIP. Open both. Expect the local Cairo footer and configured logo in the JPEG. Inspect Cache Storage after processing for absence of selected photos and outputs.

### Blockers

(none yet)

### Handoff notes

(filled in by the coding agent at the end: what was built, decisions made, files created, anything the next phase must know)
