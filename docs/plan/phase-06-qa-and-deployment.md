# Phase 6: Release QA and Cloudflare Pages

**Status:** blocked
**Goal:** Verify the production workflow on phone and desktop, document the Cloudflare Pages release procedure, and record the outcome of the HTTPS release check.  
**Depends on:** Phase 5.

### Context to read

- `AGENTS.md`
- `docs/plan/README.md`
- `docs/plan/phase-06-qa-and-deployment.md`
- `docs/plan/phase-05-pwa-and-offline.md#handoff-notes`
- `src/config.js`
- `src/strings.js`
- `package.json`
- `vite.config.js`

### Tasks

- [x] 6.1 Run a clean production build and check configuration against the owner’s phone strings and artwork choice. Record the build command, Node version, and result in `docs/deploy.md`.
- [x] 6.2 Test portrait, landscape, EXIF-rotated, 12MP+, and small photos with short and long Arabic names. Open the outputs and record dimensions, orientation, logo placement, and footer legibility in this phase file. Fix verified rendering defects in `src/brand.js`.
- [x] 6.3 Test the form and results at 360px and 1280px with keyboard and screen-reader navigation. Check labels, focus, progress announcements, 44px targets, RTL alignment, and overflow. Correct verified defects in `index.html`, `src/main.js`, `src/strings.js`, or `src/style.css` and rerun the affected checks.
- [ ] 6.4 Exercise an empty selection, corrupt file in a valid batch, duplicate filenames, repeat run, share cancellation, and offline reload. Verify the individual JPEG, ZIP contents, and mobile share result. Record device, browser, and outcomes in this phase file.
- [x] 6.5 Write `docs/deploy.md` with `npm ci`, `npm run build`, `dist/` as the publish directory, how to select the owner’s Pages project, and the post-deployment HTTPS checks. For a local release without Git integration, document uploading the built `dist/` directory to Pages. [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- [ ] 6.6 For the owner-designated Pages project, perform the authorized release and record its actual HTTPS URL in `docs/deploy.md`. Open the published app on a phone, brand and export a fresh photo, then reload offline. If the target project or publishing access is unavailable, finish the runbook and local QA, leave this task unchecked, and record what is missing under **Blockers**.

### Acceptance criteria

The recorded QA results cover real exported files, a physical phone, desktop layout, accessibility, and offline operation. `docs/deploy.md` lets another operator reproduce the build and release. A completed deployment has a recorded Pages URL and successful HTTPS smoke test.

### Verification

- [x] Run `npm ci && npm run build && test -s dist/index.html && test -s dist/sw.js && test -s dist/manifest.webmanifest`. Expect exit 0.
- [x] Run `npm run preview`, repeat one desktop ZIP export and one offline batch, and inspect the JPEGs after opening the archive. Compare the exact phone strings against the approved values.
- [ ] On the deployed HTTPS URL, check initial load, branding, supported phone sharing, installation, and an offline relaunch. Confirm the browser makes no photo-upload requests. Record the actual device, browser, URL, and results before marking the phase done.

### Local production QA, 2026-11-19

Google Chrome 157.0.8103.78 on Linux, Orca 48.1, Vite preview at `http://127.0.0.1:4186/`. Tests used generated JPEG fixtures with an asymmetric red corner marker and the original aspect ratio setting.

| Fixture | Encoded input | Export | Orientation check |
|---|---|---|---|
| Portrait | 900 × 1200 | 900 × 1200 | Portrait, marker top-left |
| Landscape | 1600 × 900 | 1600 × 900 | Landscape, marker top-left |
| EXIF orientation 6 | 1200 × 800 | 800 × 1200 | Quarter-turn clockwise, marker top-right |
| 12.2 MP | 4032 × 3024 | 2048 × 1536 | Landscape, marker top-left |
| Small | 480 × 320 | 480 × 320 | Landscape, original dimensions |

- Opened the five JPEGs from each archive. Each had the Arabic white logo over navy shading at the physical top-right and a navy footer at the bottom. The short title `النخيل` fit on one line. The long Arabic title wrapped on the portrait images and stayed clear of the contact number. The number read `01080039475` left to right, including the leading zero. Text on the 480 × 320 export was small but legible at native resolution.
- The RTL form and results used one column at 360 px and two at 1280 px. Neither viewport overflowed horizontally. Every visible form and download control measured at least 44 × 44 CSS px. Submitting a name without photos focused the file input and exposed its Arabic error. Tab reached the file picker, ratio selector, submit button, batch downloads, and individually named JPEG links in order. Orca's speech output included Arabic selection, progress and completion messages, the results landmark, and download labels.
- A corrupt file in the middle of six selections produced one Arabic error and five usable JPEGs. Duplicate source names became distinct numbered entries. Both downloaded ZIPs passed CRC checks, and the individual JPEG matched its archive entry byte for byte. Reprocessing one photo replaced the previous six rows with one result.
- After the service worker controlled the preview, Chrome reloaded with networking disabled, processed the long-name batch, and downloaded the individual JPEG and ZIP. No photo-upload requests or page exceptions were observed.

### Blockers

The owner will create the Pages project later. Production deployment, its HTTPS URL, physical-phone export, installation, and offline relaunch remain pending. The 360 px check used a resized desktop browser.

While native sharing is paused, defer the sharing and cancellation checks in tasks 6.4 and 6.6 and their verification. Record them as pending when reporting release QA.

### Handoff notes

The clean production build and desktop QA passed. Corrected the configured logo corner to match the recorded owner choice. The build and release procedure is in [docs/deploy.md](../deploy.md). Complete the physical-phone and HTTPS checks there once the owner provides the Pages target.
