# Phase 4: Downloads and sharing

**Status:** blocked  
**Goal:** Let phone and desktop users download all branded photos as separate JPEGs or together in one ZIP, with a download link for each preview.  
**Depends on:** Phase 3.

### Context to read

- `AGENTS.md`
- `docs/plan/README.md`
- `docs/plan/phase-04-downloads-and-sharing.md`
- `docs/plan/phase-03-batch-interface.md#handoff-notes`
- `src/main.js`
- `src/strings.js`
- `package.json`

### Tasks

- [x] 4.1 In `src/main.js`, assign every successful JPEG a safe `.jpg` filename using its batch position and source basename. Verify two sources with the same name yield distinct filenames without directory separators.
- [x] 4.2 In `src/main.js` and `src/strings.js`, add the batch action «تنزيل الكل كصور منفصلة». One tap requests a separate download for each successful JPEG in input order using its existing blob and filename. Keep a download link on each successful preview so users can save a specific image or finish saving files if their browser restricts multiple downloads.
- [x] 4.3 Add JSZip to `package.json` and `package-lock.json`. Alongside the separate-images action, offer «تنزيل الكل كملف ZIP واحد». Include the same JPEG blobs under the same filenames. Enable both batch actions once processing finishes with at least one successful image.
- [ ] 4.4 In `src/main.js`, prepare `File` objects from completed results and check `navigator.canShare({ files })` with the actual payload before offering the Arabic share action from `src/strings.js`. Call `navigator.share` directly from the user’s tap. Verify download access when sharing is unavailable.
- [ ] 4.5 In `src/main.js` and `src/strings.js`, distinguish share cancellation from failure, prevent duplicate ZIP generation, and restore controls after errors. Verify a cancelled share can be retried.
  - [x] Prevent duplicate ZIP generation and restore controls after a ZIP error.
  - [ ] Share cancellation and retry are paused by the owner.

### Acceptance criteria

Both batch actions use only the current batch’s successful results. On a browser that allows multiple downloads, the separate-images action saves one JPEG per success. The ZIP action saves one archive containing those same files. Both actions are available independently of native sharing.

### Verification

- [ ] Run `npm ls jszip && npm run build && npm run preview`. Expect a resolved JSZip dependency and a working production preview.
- [x] Try both batch actions on the partial batch below. Allow multiple downloads if prompted. Compare the saved JPEG filenames and bytes with the extracted ZIP entries and open the photos. Repeat with multiple downloads blocked and confirm that the per-photo links and ZIP still work. Run an all-failed batch and verify neither batch action can export the previous results.
- [x] Process two files with the same basename and one bad file. Save the ZIP as `/tmp/almaher-batch.zip`. Run `unzip -t /tmp/almaher-batch.zip` and `unzip -Z1 /tmp/almaher-batch.zip`. Expect a valid archive and two distinct JPEG entries. Open both and compare with the previews.
- [ ] On a phone in a secure context with file-sharing support, share to a receiving app and inspect the JPEGs. Cancel a second attempt and retry. On a browser rejecting the payload, verify that download actions remain available and the share action is absent.

### Blockers

The owner paused Web Share API work. Proceed with tasks 4.1–4.3 and the ZIP safeguards in 4.5. Defer task 4.4, the share-specific parts of 4.5, and native sharing verification until the owner resumes this work.

The sandbox denied the Vite preview listener on port 4173 with `EPERM`. The preview command still needs a manual check on a host that allows listening. Browser verification below used the production files from `dist/` via Playwright request routing.

### Handoff notes

Each successful result in `src/main.js` now stores a safe JPEG filename alongside its blob and preview URL. The prefix is the original one-based batch position, including positions occupied by failed files. Preview links and the separate-images action use the existing URLs. Both batch actions appear after processing finishes with at least one success. ZIP creation locks the form and ZIP button until the download request or error completes.

JSZip 3.10.2 is the new runtime dependency for creating the archive on-device. Vite emits it as a separate chunk loaded on the first ZIP request. Include that chunk when precaching the build in Phase 5.

- A clean npm install from the lockfile and the production build passed.
- Chromium downloaded two different images selected as `موقع.png`, with a corrupt file between them. Individual exports were `001-موقع.jpg` and `003-موقع.jpg` in that order. Both decoded and matched the preview blobs and corresponding ZIP entries byte for byte. Both unzip checks passed on `/tmp/almaher-batch.zip`.
- The automated browser continued to allow both downloads with its automatic-download setting on Block. A separate test suppressed the second automatic link click. Clicking the remaining preview link and the ZIP action each produced the expected download.
- A duplicate ZIP click produced one archive. A forced ZIP failure showed Arabic recovery guidance, unlocked the controls and allowed a successful retry. An all-failed replacement batch cleared the links, hid both actions and produced no stale downloads.
- At 360 CSS pixels all download controls were 44 pixels tall and the page fit without horizontal overflow.
