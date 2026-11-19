# Phase 3: Arabic batch interface

**Status:** blocked  
**Goal:** Let an operator enter one project name, choose multiple photos, and review the results of a local batch.  
**Depends on:** Phase 2.

### Context to read

- `AGENTS.md`
- `docs/plan/README.md`
- `docs/plan/phase-03-batch-interface.md`
- `docs/plan/phase-02-canvas-branding.md#handoff-notes`
- `index.html`
- `src/main.js`
- `src/strings.js`
- `src/config.js`
- `src/brand.js`

### Tasks

- [x] 3.1 Build the form and results area in `index.html` and `src/main.js` using mobile-first logical Tailwind utilities. Put all labels in `src/strings.js`. Verify one column at 360px and two columns at 1280px.
- [x] 3.2 In `src/main.js` and `src/strings.js`, add a labeled project-name field. Trim and require the name before processing. Remember the last name in `localStorage` and keep the form usable if storage is unavailable.
- [x] 3.3 In `src/main.js` and `src/strings.js`, wire a multiple-image picker and selected-file count. Show the configured phone numbers with `dir="ltr"`. Confirm the operator can replace the selection before processing.
- [x] 3.4 In `src/main.js`, capture the batch name and selection on start, call `brandPhoto` sequentially, and prevent concurrent runs or mid-run changes. Report completed/total progress through an Arabic live status in `src/strings.js`.
- [x] 3.5 In `src/main.js` and `src/strings.js`, render successful previews and per-file failures in input order. Keep successful JPEG blobs available for output and show an accurate final count.
- [x] 3.6 In `src/main.js`, clear prior results on a new run, revoke their preview URLs, and restore controls after success or failure. Verify a second run and reselecting the same photo.

### Acceptance criteria

One action processes the selected photos under the displayed project name. A bad photo leaves the other results usable. Reload restores the project name. The phone and desktop layouts expose the same controls with touch targets of at least 44 × 44 CSS pixels.

### Verification

- [ ] Run `npm run build && npm run preview`. Open the printed address at 360px and 1280px. Check layout, keyboard navigation, Arabic labels, LTR numbers, and control dimensions.
- [x] Try a whitespace-only name and an empty selection. Then process two good photos and one corrupt image. Expect input guidance, progress, two previews, and one identified failure.
- [x] Reload, verify the remembered name, and run two successive batches with different names. Expect the current name in each JPEG and only current results on screen. Try a run with browser storage blocked.
- [x] Inspect the browser Network panel while processing. Expect photo bytes to stay on the device.

### Blockers

Vite built the production bundle. The sandbox denied the preview listener on port 4173 with `EPERM`. The first verification item remains open for a check at the printed preview URL on a host that permits local listeners.

### Handoff notes

The entry page now accepts a project name and multiple images. The last trimmed name is stored under `almaher.projectName`. The module-local `results` array in `src/main.js` holds the current batch in input order. A success has `name`, `projectName`, `blob` and `url`. A failure has `name`, `projectName` and an Arabic `error`. Starting another valid run releases the old URLs and resets the array.

Chromium loaded the built files from `dist/` using Playwright request routing. At 360px the form and results stacked. At 1280px they appeared side by side. Neither layout overflowed horizontally. Keyboard focus moved from project name to image picker to submit. The three controls were 48px, 78px and 48px tall. The configured phone number appeared LTR and the header logo loaded.

A whitespace-only name and empty picker showed both Arabic field errors. Replacing a one-file selection with three updated the count. Two valid images with a corrupt JPEG between them produced two decodable JPEG previews and one named failure in the correct order. Progress advanced from zero to three. The controls stayed disabled during encoding, a second submit was ignored, and only one encoder ran at a time. Browser request monitoring saw no photo transfer.

Reload restored the name. Canvas text checks recorded the first batch name on both successful exports and the new name on the second batch. Both obsolete preview URLs were revoked. With all localStorage access blocked, the form recovered after an all-failure batch, then processed the same reselected photo twice with one current preview each time.
