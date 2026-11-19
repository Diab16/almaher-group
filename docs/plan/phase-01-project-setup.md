# Phase 1: Project setup

**Status:** blocked  
**Goal:** Produce a buildable Arabic RTL shell with local branding assets, a working Cairo font, and the approved configuration.  
**Depends on:** none.

### Context to read

- `AGENTS.md`
- `docs/plan/README.md`
- `docs/plan/phase-01-project-setup.md`

### Tasks

- [x] 1.1 Recheck the official Tailwind Vite guide before installing. Create `package.json`, `package-lock.json`, `.gitignore`, and `vite.config.js` for vanilla Vite, Tailwind v4, and `@tailwindcss/vite`. Register the plugin and define `dev`, `build`, and `preview` scripts. Verify the installed major version with `npm ls`. [Official Tailwind Vite setup](https://tailwindcss.com/docs/installation/using-vite)
- [x] 1.2 Copy the four supplied PNGs from `logos/` into `public/logos/`. Preserve `almaher-logo-full.png`, `almaher-logo-full-white.png`, and `almaher-logo-icon.png`. Copy `almaher-logo-full-white (arabic only).png` as `almaher-logo-full-white-arabic.png`. Compare each copy with its source.
- [x] 1.3 Place a licensed Cairo WOFF2 with Arabic glyph coverage in `public/fonts/cairo.woff2` and include its license alongside it. In `src/style.css`, import Tailwind, declare `@font-face`, and define the Cairo and `#02234B` navy theme tokens. Verify the browser renders an Arabic sample in Cairo.
- [x] 1.4 Create `src/config.js` with the public URL `/logos/almaher-logo-full-white-arabic.png`, physical corner `top-right`, the owner’s exact phone strings in order, and a 2048-pixel longest-edge limit. Compare the strings directly with the owner’s supplied values.
- [x] 1.5 Create `src/strings.js` for the Arabic app name and shell text. Wire it through `src/main.js` so the browser title and visible heading use the same source.
- [ ] 1.6 Create `index.html` with `lang="ar"`, `dir="rtl"`, a mobile viewport, and the CSS and JavaScript entries. Render a simple shell with the Cairo and navy utilities. Verify it through both Vite dev and production preview.

### Acceptance criteria

A clean install builds `dist/`. The page opens in Arabic RTL, the heading uses local Cairo, and the configured logo URL resolves directly. The source and runtime logo files can be traced to each other.

### Verification

- [x] Run `npm ci && npm ls vite tailwindcss @tailwindcss/vite && npm run build`. Expect success, Tailwind v4, and `dist/index.html`.
- [x] Run `diff -q 'logos/almaher-logo-full-white (arabic only).png' public/logos/almaher-logo-full-white-arabic.png`. Expect no output and exit 0. Run `cmp` on each of the three same-named source/runtime pairs with the same expected result.
- [ ] Run `npm run dev`, open the printed address at 360px, and inspect the rendered Arabic heading. Expect RTL direction, Cairo glyphs, and a successful local font request.
- [ ] Run `npm run preview`. Open `/logos/almaher-logo-full-white-arabic.png` and `/fonts/cairo.woff2` on the preview origin. Expect successful responses and no external font requests on the app page.

### Blockers

Both Vite commands reached server startup. The sandbox denied binding to loopback ports 5173 and 4173 with `EPERM`. The live-server checks for task 1.6 remain open.

### Handoff notes

The configured phone array contains the single approved string `01080039475`. The local font is the Arabic variable-weight WOFF2 from `@fontsource-variable/cairo@5.3.0`, with its upstream license in `public/fonts/LICENSE.txt`.

A clean npm install built the shell with Vite 8.3.7 and Tailwind 4.3.5. All four logo copies matched their sources. At 360 CSS pixels, Chromium rendered the Arabic heading in RTL with both Vite-transformed development files and the production files from `dist/`. Playwright supplied those files directly to the browser. Chromium reported Cairo for the heading glyphs, and every production asset request used the page origin.

To finish verification, open the addresses printed by `npm run dev` and `npm run preview` on a machine that permits local listeners. Check the heading at 360px on the dev server and the local logo and font URLs on the preview server.
