# Cloudflare Pages release

## Build from the repository root

```sh
npm ci
npm run build
test -s dist/index.html && test -s dist/sw.js && test -s dist/manifest.webmanifest
```

The clean build passed on Node v24.19.0. Vite 8.3.7 produced the app and Workbox precached 13 entries. The lockfile install reported four moderate advisories and one high advisory. The runtime Arabic white wordmark matched the supplied PNG byte for byte. The release configuration uses the physical top-right corner, the approved phone string `01080039475`, and a 2048 px longest edge.

## Select the release target

The owner will create the Pages project later. The production URL and physical-phone HTTPS results are pending.

In the Cloudflare dashboard, switch to the account named by the owner. Under **Workers & Pages**, open the designated Pages project and verify its name, production branch, and deployment method. Choose the matching procedure below.

- **Git integration.** Use the repository root as the root directory, `npm run build` as the build command, and `dist` as the output directory. Set `NODE_VERSION` to `24.19.0` to reproduce the tested environment. Release the tested commit through the configured production branch and confirm the build succeeded in **Deployments**. [Cloudflare build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- **Direct Upload.** Build locally using the commands above. In the owner's Direct Upload project, choose **Create a new deployment**, select **Production**, upload the built `dist/` folder, and select **Save and Deploy**. For the first deployment, the owner can create the Pages application using **Drag and drop your files** and the chosen project name. [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

## Verify the published build

1. Copy the production HTTPS URL from the project's deployment details. Open it in a fresh desktop browser and on a physical phone. Record the URL, commit, device, OS, browser, and date here.
2. Using an Arabic project name and a fresh camera photo, export and open a JPEG. Check orientation, the white Arabic logo at top-right, the project name, and the exact phone number. On desktop, download the ZIP and open a JPEG from it.
3. Monitor the Network panel during selection, branding, and download. Confirm no request transmits photo data. On a phone that supports file sharing, test sharing and cancellation when the owner resumes native-share checks.
4. While online, verify installation using the browser’s install or home-screen action. After the service worker controls the page, close the app, enable airplane mode, turn off Wi-Fi, relaunch, and export a newly selected photo. Record each outcome before signing off the release.
