# Phase 2: Canvas branding engine

**Status:** blocked  
**Goal:** Verify the branding engine against exported JPEGs, including a rotated portrait and a batch of large phone photos.  
**Depends on:** Phase 1.

### Context to read

- `AGENTS.md`
- `docs/plan/README.md`
- `docs/plan/phase-02-canvas-branding.md`
- `docs/plan/phase-01-project-setup.md#handoff-notes`
- `src/config.js`
- `src/style.css`

### Tasks

- [x] 2.1 Create `src/brand.js` with an async `brandPhoto(file, projectName, config)` entry point returning a JPEG `Blob`. Load the configured logo once per URL and await `document.fonts.load(...)` for the actual Cairo footer font with an Arabic text sample before drawing. Surface asset failures to the caller.
- [x] 2.2 In `src/brand.js`, decode with `createImageBitmap(file)`. Use the oriented dimensions to compute a proportional fit within `config`’s longest-edge limit. Verify the dimensions on a small image and an oversized portrait.
- [x] 2.3 In `src/brand.js`, draw the photo and the proportional white logo on a navy backing. Use physical canvas coordinates for both supported corners. Verify left and right using config overrides in a temporary harness.
- [x] 2.4 In `src/brand.js`, overlay a navy footer. Measure the Cairo project title with RTL direction, right-align it, and shrink to fit its allotted space. For exceptionally long names, wrap within the footer and ellipsize at the readable minimum. Verify the title stays inside its area.
- [x] 2.5 In `src/brand.js`, give the configured phone numbers a separate footer area. Draw each exact string with `ctx.direction = 'ltr'` and preserve the configured order. Verify a leading zero and a `+` prefix using harness-only values.
- [x] 2.6 In `src/brand.js`, export JPEG at quality 0.9. Handle failed decode or encoding, close each bitmap, and release the working canvas after each attempt. Verify a bad file followed by a good file still yields the good JPEG.
- [ ] 2.7 Use a temporary `brand-harness.html` to exercise the production module with local fixtures on desktop and a phone. Record input orientation, source/output dimensions, phone/browser, and results in this phase’s handoff. Remove the temporary page after verification.

### Acceptance criteria

The exported JPEG opens upright, preserves the photo’s proportions, respects the size limit, and shows the correct physical logo placement. A long Arabic title and LTR phone numbers remain legible and separate. A phone completes a three-photo 12MP+ sequence.

### Verification

- [ ] Run `npm run dev -- --host 0.0.0.0`. Open the temporary harness on a local test network. Export a landscape, a small image, and a known EXIF-rotated portrait with an identifiable top edge. Open each saved JPEG independently and check its orientation and dimensions.
- [x] Export the same image with both corner settings, a long Arabic project name, and test strings containing a leading zero and `+`. At full resolution, check letter joining, digit order, margins, footer fit, and logo visibility on a bright area.
- [ ] Process three 12MP+ photos consecutively on a phone, then a corrupt file and a valid photo. Expect the tab to stay usable, the failure to be reported, and the final JPEG to open.
- [x] After removing the harness, run `test ! -e brand-harness.html && npm run build`. Expect exit 0.

### Blockers

The sandbox denied the Vite LAN listener on port 5173 with `EPERM`. No physical phone was connected. The desktop harness loaded the production module and local assets through Playwright request routing. The LAN and physical-phone portions of task 2.7 remain open.

### Handoff notes

Import `brandPhoto` from `src/brand.js` and call `await brandPhoto(file, projectName, config)` for each file in sequence. The result is a JPEG Blob. Failures reject with Arabic messages from `src/strings.js`. The Arabic Cairo subset lacks Western numerals, so the footer also loads the Latin WOFF2 from the same licensed Cairo package.

Headless Chromium 157 on Linux reopened each generated JPEG in an independent image element. Fixtures used a red stripe to identify the intended top edge. For EXIF 6 the stripe was on the stored left edge and appeared at the top after export.

| Fixture | Stored dimensions | EXIF orientation | JPEG dimensions |
|---|---|---|---|
| Small landscape | 320 × 240 | Default | 320 × 240 |
| Oversized landscape | 2560 × 1440 | Default | 2048 × 1152 |
| Rotated portrait | 4096 × 3072 | 6, rotate 90° clockwise | 1536 × 2048 |
| Large sequence, first | 4032 × 3024 | Default | 2048 × 1536 |
| Large sequence, second | 4096 × 3072 | 6, rotate 90° clockwise | 1536 × 2048 |
| Large sequence, third | 3024 × 4032 | Default | 1536 × 2048 |

A 1024 × 768 white fixture confirmed each physical logo corner against the untouched opposite corner. Full-resolution inspection showed joined Arabic lettering, a two-line ellipsized title, and separate LTR lines for `01080039475` and `+20 123 456 7890`. The logo loaded once for repeated exports. A missing logo, corrupt input and simulated null JPEG encoder result each raised an error. A subsequent 640 × 480 JPEG opened successfully. All five decoded photo bitmaps in the sequence and recovery test were closed and all five working canvases were reset.

#### Repeating the outstanding phone check

On a host that permits LAN access, temporarily save the following as `brand-harness.html` beside `index.html`. Start Vite with the command in Verification and open `/brand-harness.html` on the phone. Select three 12MP+ photos together, then select a corrupt file and finally a valid photo. Tap each result to inspect it. Record the handset, browser, orientations, dimensions and whether the tab survived the sequence. Remove the temporary file afterward.

```html
<!doctype html>
<html lang="ar" dir="rtl">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="/src/style.css">
<input type="file" multiple aria-label="اختيار الصور">
<ol></ol>
<script type="module">
  import { brandPhoto } from './src/brand.js'
  import { config } from './src/config.js'
  const picker = document.querySelector('input')
  picker.onchange = async () => {
    picker.disabled = true
    for (const file of picker.files) {
      const row = document.createElement('li')
      document.querySelector('ol').append(row)
      try {
        const jpeg = await brandPhoto(file, 'مشروع الماهر', config)
        const link = document.createElement('a')
        link.href = URL.createObjectURL(jpeg)
        link.download = file.name + '.jpg'
        link.textContent = file.name
        row.append(link)
      } catch (error) {
        row.textContent = error.message
      }
    }
    picker.value = ''
    picker.disabled = false
  }
</script>
</html>
```
