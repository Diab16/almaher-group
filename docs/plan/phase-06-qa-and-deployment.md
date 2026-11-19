# Phase 6: Release QA and Cloudflare Pages

**Status:** todo  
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

- [ ] 6.1 Run a clean production build and check configuration against the owner’s phone strings and artwork choice. Record the build command, Node version, and result in `docs/deploy.md`.
- [ ] 6.2 Test portrait, landscape, EXIF-rotated, 12MP+, and small photos with short and long Arabic names. Open the outputs and record dimensions, orientation, logo placement, and footer legibility in this phase file. Fix verified rendering defects in `src/brand.js`.
- [ ] 6.3 Test the form and results at 360px and 1280px with keyboard and screen-reader navigation. Check labels, focus, progress announcements, 44px targets, RTL alignment, and overflow. Correct verified defects in `index.html`, `src/main.js`, `src/strings.js`, or `src/style.css` and rerun the affected checks.
- [ ] 6.4 Exercise an empty selection, corrupt file in a valid batch, duplicate filenames, repeat run, share cancellation, and offline reload. Verify the individual JPEG, ZIP contents, and mobile share result. Record device, browser, and outcomes in this phase file.
- [ ] 6.5 Write `docs/deploy.md` with `npm ci`, `npm run build`, `dist/` as the publish directory, how to select the owner’s Pages project, and the post-deployment HTTPS checks. For a local release without Git integration, document uploading the built `dist/` directory to Pages. [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- [ ] 6.6 For the owner-designated Pages project, perform the authorized release and record its actual HTTPS URL in `docs/deploy.md`. Open the published app on a phone, brand and export a fresh photo, then reload offline. If the target project or publishing access is unavailable, finish the runbook and local QA, leave this task unchecked, and record what is missing under **Blockers**.

### Acceptance criteria

The recorded QA results cover real exported files, a physical phone, desktop layout, accessibility, and offline operation. `docs/deploy.md` lets another operator reproduce the build and release. A completed deployment has a recorded Pages URL and successful HTTPS smoke test.

### Verification

- [ ] Run `npm ci && npm run build && test -s dist/index.html && test -s dist/sw.js && test -s dist/manifest.webmanifest`. Expect exit 0.
- [ ] Run `npm run preview`, repeat one desktop ZIP export and one offline batch, and inspect the JPEGs after opening the archive. Compare the exact phone strings against the approved values.
- [ ] On the deployed HTTPS URL, check initial load, branding, supported phone sharing, installation, and an offline relaunch. Confirm the browser makes no photo-upload requests. Record the actual device, browser, URL, and results before marking the phase done.

### Blockers

While native sharing is paused, defer the sharing and cancellation checks in tasks 6.4 and 6.6 and their verification. Record them as pending when reporting release QA.

### Handoff notes

(filled in by the coding agent at the end: what was built, decisions made, files created, anything the next phase must know)
