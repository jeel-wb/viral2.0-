# V28 on Render

Use the contents of TVT as your repository root. For an existing Static Site, keep its domain, set Node 24, build with `npm ci && npm run build` and publish `dist/client`. Copy the headers from render.yaml into Render's Headers settings. Blueprint users can use render.yaml directly. Keep HTML revalidated. Rename updated videos or posters when changing them to avoid stale browser caches.

Static hosting serves the site through a CDN. Keep the existing same-origin /api/contact backend or route that path to the Worker in README via a reverse proxy preserving the original origin. Static hosting alone cannot send email. Keep secrets off the static site.

## Capacity planning

100,000 visits and 100,000 simultaneous users need different budgets. At 3.2 MB per cold visit allow about 320 GB per 100,000 visits before additional service images and retries. Over one minute this is roughly 43 Gbit/s across the CDN. Check Render bandwidth allowance, spending limits and peak delivery with Render before launch. Check Render events, response codes and regional TTFB during any outage.

On approved staging, after building, run `node traffic-assets.mjs` then use `k6 run -e STAGING=https://your-test-host -e RATE=2 traffic.js`. Each iteration downloads a cold desktop asset set, without submitting forms. Raise arrivals per second in agreed steps. Monitor dropped iterations, 429/5xx, transfer rates and p95. Use distributed clients for large peaks. Model concurrency using measured session duration. This is a test plan, not certification.
