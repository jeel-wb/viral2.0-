# The Viral Theory • V29

## Windows local setup

Extract the ZIP to a short path like C:\TVT28. Open the TVT directory containing package.json in PowerShell. Install Node.js 24 LTS first.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173/ or the address Vite prints. Do not double-click index.html. Stop the server with Ctrl+C. For production verification run

```powershell
npm.cmd run build
npx.cmd vite preview --outDir dist/client --port 5428
```

Open http://localhost:5428/ in a new tab. To run tests set $env:CHROMIUM to a Chrome executable such as C:\Program Files\Google\Chrome\Application\chrome.exe in another PowerShell. With the preview running, run `npm.cmd test` and `node qa-motion.mjs`. The archived scripts in legacy document older versions. Use the root scripts for this release.

## Render

Use a Static Site. If Git contains the outer TVT folder, set Root Directory to TVT. Leave it empty if package.json is already at repository root. The build command is `npm ci && npm run build` and the publish directory is `dist/client`. Use Node 24. Copy the headers from render.yaml for an existing site. See RENDER.md for staging tests. No changes have been made to production.

The frontend uses the same POST /api/contact and expects a same-origin backend. Static Site hosting and Vite preview alone cannot deliver email. Keep the existing proxy and Worker binding, or configure them separately before launch. The Worker entry is dist/server/index.js. Its ASSETS binding serves dist/client. Set RESEND_API_KEY, CONTACT_FROM and CONTACT_TO only on the backend. For local development use a private .env.local based on .env.example. The rate limiter is per Worker isolate. Use edge rate limiting at scale.

## Viewing modes

Auto uses the animated layered renderer for software graphics, unavailable WebGL or Save Data. Hardware WebGL starts with compact maps and requests larger textures sequentially. Select 3D for the original high-detail assets on WebGL. Select Lite for the animated layers. A saved mode can be overridden with ?quality=3d, ?quality=lite or ?quality=auto. Append &profile=1 to inspect window.tvtProfile. GPU time is only populated when the browser supports timer queries. Zero means unavailable or pending.

The silent film plays once per tab session on home, with Skip and Escape. Reduced motion, Save Data and section deep links skip the film. Slow or failed playback switches to the logo, with a hard timeout. Open a fresh tab to replay. The first-visit guide is stored separately and accessible from Menu.

## V29 inner pages

The first compact slide is Home with a Sun link to About Us. Earth and Contact Us are last. The overview uses the same logical order. Desktop orbits retain the V28 ordering. Article content and URLs come from index.html. cards.ts builds service navigation. interior.ts and interior.css compose the scrollable sections. The 10 transparent sculptures are rendered offline, so no additional WebGL scene or Blender installation is needed to run the site.

To regenerate the illustrations with Blender 4.3, run `blender -b -t 2 -P sculptures.py` in this directory. This replaces the generated WebP files. Production includes only the finished images.

With the preview on port 5428, run `node review29.mjs` to check widths and `node qa-journey.mjs` for direct links, touch and cold-load measurements. See REVIEW.md and review/ for the V29 review. QA.md and evidence/ are historical V28 results.

## V28 performance foundation

- Preserved V27 content, navigation, contact code, original lighting and high resolution maps. Added layered motion from the original Three.js render, with separate clickable planets, a matching sky and responsive mobile controls.
- Added async shader preparation, progressive texture replacement, batched Saturn rings and instanced debris. Frame timing drives adaptive resolution. Rendering pauses in hidden tabs and slows when reading.
- Added Playwright production checks, a Render audit, measurements and screenshots in evidence. See QA.md for limitations.
