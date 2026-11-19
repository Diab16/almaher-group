# Photo Branding Tool implementation plan

Build for Al Maher Group, a real estate developer. Users select a batch of construction-site photos and enter one project or site name for the batch. Add the company logo in the configured top-left or top-right corner and a footer bar with the configured phone numbers and the batch's project name. The branded photos are intended for Facebook posts. Design for non-technical Arabic-speaking users, primarily on phones, with desktop support.

### Fixed stack

Copied from `AGENTS.md`:

- Use a static, client-side Vite app with vanilla JavaScript ES modules and no UI framework. Keep photos on the device. Do not use a backend or upload photos to a server.
- Use Tailwind CSS v4 with `@tailwindcss/vite`. Check the current official Tailwind documentation for the exact Vite setup before installing.
- Composite images with the HTML Canvas 2D API.
- Use JSZip for desktop batch ZIP downloads and the Web Share API with files for sharing from phones. Check `navigator.canShare({ files })` before offering file sharing.
- Make the app an installable, offline-capable PWA with a web manifest and service worker. Prefer `vite-plugin-pwa` and cache the app shell and its required assets for offline use.
- Self-host Cairo as a `.woff2` file in the repo. Do not request Google Fonts at runtime.
- Deploy to Cloudflare Pages over HTTPS. Build with `npm run build` and publish `dist/`.

### Status table

Allowed statuses are `todo`, `in progress`, `done`, and `blocked`. Keep the phase file and table in sync.

| Phase | Title | Status | Notes |
|---|---|---|---|
| 1 | [Project setup](phase-01-project-setup.md) | blocked | Shell built and browser-tested. Live dev and preview checks await a host that permits local listeners. |
| 2 | [Canvas branding engine](phase-02-canvas-branding.md) | blocked | Engine and desktop JPEG checks passed. Local-network and physical-phone verification remain. |
| 3 | [Arabic batch interface](phase-03-batch-interface.md) | blocked | All six interface tasks passed browser checks. The live Vite preview URL remains to be checked. |
| 4 | [Downloads and sharing](phase-04-downloads-and-sharing.md) | blocked | Individual, separate-batch and ZIP downloads verified. Native sharing is paused. Live preview check remains. |
| 5 | [Installation and offline use](phase-05-pwa-and-offline.md) | in progress | 5 tasks. Test the production build with the network disabled. |
| 6 | [Release QA and Cloudflare Pages](phase-06-qa-and-deployment.md) | blocked | Local build, exports, accessibility, and offline QA passed. Pages project and physical-phone release checks pending. |

### Decisions and prerequisites

- The owner selected the **Arabic-only white wordmark on a navy backing**, in the **physical top-right corner**. The corner is controlled by `src/config.js`. Test both supported values in Phase 2. The operator enters only the project name for each batch.
- The footer **overlays the bottom edge**. The exported JPEG keeps the oriented photo’s aspect ratio.
- The owner approved one footer number, `01080039475`. Preserve it as a string.
- Planning defaults are **2048 pixels on the longest edge**, without upscaling, and **JPEG quality 0.9**. The size limit belongs in `src/config.js`.
- At inspection, the project contained `AGENTS.md`, `CLAUDE.md` pointing to it, and four PNGs in `logos/`. Git did not recognize the directory as a worktree. Phase 1 copies the PNGs into `public/logos/` and sets browser paths from the public root.
- The six phases follow the suggested order. Phase 2 verifies the exported pixels and phone memory behavior before the batch interface depends on the engine.

### Workflow rules for the coding agent

1. Each phase is executed in a NEW chat with no memory of previous chats. The only memory is the files in this repo.
2. At the start of a phase: read `AGENTS.md`, `docs/plan/README.md`, the phase file, and the "Handoff notes" of the previous phase. Do not read other phase files.
3. Work on ONE phase only. Never start tasks from another phase, even if they look easy.
4. Work through tasks in order. As soon as a task is finished and verified, change its `- [ ]` to `- [x]` in the phase file right away, not at the end.
5. Do not mark a task done unless it was actually verified (run the command, check the result in the browser or output). If a task cannot be completed, leave it unchecked and add the reason under "Blockers" in the phase file.
6. Before finishing: run all items in the phase's "Verification" checklist, check them off, fill in the "Handoff notes" section, and update the status table in this README.
7. Make one git commit per phase (or per logical group of tasks) with a clear message, only if the repo is a git repo.
8. If a requirement is unclear or conflicts with AGENTS.md, stop and ask me instead of guessing.
9. Keep changes minimal and inside the phase scope. No extra dependencies without a one-line justification in the phase file.

### How to start a phase

> Read AGENTS.md and docs/plan/README.md, then execute Phase N from docs/plan/phase-0N-*.md following the workflow rules. Stop when the phase is done and tell me what to check manually.
