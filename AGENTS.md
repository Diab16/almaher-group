# Photo Branding Tool

## Product

- Build for Al Maher Group, a real estate developer. Users select a batch of construction-site photos and enter one project or site name for the batch.
- Add the company logo in the configured top-left or top-right corner and a footer bar with the configured phone numbers and the batch's project name. The branded photos are intended for Facebook posts.
- Store the logo path, logo corner, phone numbers, and max image size in `src/config.js`. Only the project name changes per batch.
- Design for non-technical Arabic-speaking users, primarily on phones, with desktop support.

## Fixed Stack and Architecture

- Use a static, client-side Vite app with vanilla JavaScript ES modules and no UI framework. Keep photos on the device. Do not use a backend or upload photos to a server.
- Use Tailwind CSS v4 with `@tailwindcss/vite`. Check the current official Tailwind documentation for the exact Vite setup before installing.
- Composite images with the HTML Canvas 2D API.
- Use JSZip for desktop batch ZIP downloads and the Web Share API with files for sharing from phones. Check `navigator.canShare({ files })` before offering file sharing.
- Make the app an installable, offline-capable PWA with a web manifest and service worker. Prefer `vite-plugin-pwa` and cache the app shell and its required assets for offline use.
- Self-host Cairo as a `.woff2` file in the repo. Do not request Google Fonts at runtime.
- Deploy to Cloudflare Pages over HTTPS. Build with `npm run build` and publish `dist/`.

## File Layout

- `index.html` for the HTML entry point.
- `src/main.js` for UI wiring and batch actions.
- `src/brand.js` for Canvas 2D compositing.
- `src/config.js` for the logo path, logo corner, phone numbers, and max image size.
- `src/strings.js` for every user-facing UI string.
- `src/style.css` for `@import "tailwindcss";`, `@font-face`, and `@theme`.
- `public/` for runtime logo PNGs, PWA icons, and other static manifest assets. Use the supplied assets in `logos/` as the source for logo exports.
- `public/fonts/` for the Cairo `.woff2` file.

## Arabic and RTL

- Set `<html lang="ar" dir="rtl">`. Write all user-facing text in Arabic, including errors and status messages, and keep the strings in `src/strings.js`.
- Use logical Tailwind utilities such as `ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `start-*`, and `end-*`. Avoid physical utilities such as `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, and `right-*` in the UI.
- Render phone numbers LTR with `dir="ltr"` in the DOM and `ctx.direction = 'ltr'` when drawing them on canvas. Use RTL direction when drawing Arabic project names.

## Tailwind and Layout

- Write mobile styles as base utilities, then use `md:` or `lg:` for larger screens. Use one column on phones and two on desktop.
- Style with Tailwind utilities in HTML and JavaScript templates. Add custom CSS only where a utility cannot cover the need.
- Define the brand tokens in `@theme` in `src/style.css`, including primary navy `#02234B` and Cairo. Use token-based utilities in components and keep raw color values in the theme.
- Use touch targets of at least 44 × 44 CSS pixels, readable text on phones, and simple layouts with minimal decoration.

## Canvas Processing

- Await `document.fonts.load(...)` for the Cairo font used by the footer before drawing the first image.
- Decode photos with `createImageBitmap(file)` to respect EXIF orientation.
- Preserve image aspect ratio when applying the configured size limit. Treat the configured logo corner as a physical corner of the output image.
