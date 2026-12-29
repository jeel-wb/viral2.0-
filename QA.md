# V28 review

No deployment or Git changes. The supplied V26 preview and V27 full 3D path served as references. Original JPG maps and intro MP4 files matched V20 byte for byte. Compare evidence/original0.jpg, before0.jpg, after0.jpg and upgraded.jpg. The last image is an explicit low-buffer stress run. Full-resolution surfaces arrive progressively.

## Single-run production samples

| Chromium, Linux | TTFB ms | LCP ms | CLS | slowest observed event ms | browser transfer MB |
|---|---:|---:|---:|---:|---:|
| Live Render cold |101|924|.001|472|1.65|
| Live repeat |70|708|.004|376|.011|
| Local V27 cold |6|676|.003|296|1.65|
| Local V27 repeat |7|488|.006|232|.011|
| Local V28 animated Auto cold |7|616|.0001|80|.54|
| Local V28 repeat |12|372|.0001|168|.005|
| V28 WebGL disabled |26|904|.0001|152|.54|
| V28 intro desktop |6|624|.0001|80|2.34|
| V28 mobile 390×844 Slow 4G, 4× CPU |12|2136|.007|104|2.04|
| Original full 3D |67|976|.0001|—|8.29|
| V28 forced 3D during upgrades |11|1236|.002|—|4.90|

Two shared CPU cores, SwiftShader, no dedicated GPU. Auto used animated layers on this software renderer. Measurements include development iterations before final shader scaling and cleanup. Desktop cold/repeat scenarios intentionally bypass the intro for comparison. Slow mobile includes intro, 150 ms configured latency and 1.6 Mbps down. Browser timing can undercount streamed media. Local TTFB is not representative of regional hosting. Event Timing around a synthetic menu click is not field INP. Individual LCP and CLS samples met targets. No p75 claim. Runs had varying CPU contention.

V27 cold recorded 34 long tasks and V28 desktop Auto recorded zero. Full V28 WebGL first draw was slower in this sample (1781 vs 1109 ms) while the motion layers were available. Original draw instrumentation estimated 255 calls per frame. Final renderer counters showed 61 calls, 13 textures, 113 ms async compile preparation at 0.55 DPR. Estimated cumulative RGBA mip allocations were 299 MiB original and 94 MiB during progressive loading, not peak or final VRAM. The 8K sky remains expensive. See gpu.json for V8 parse and compilation event totals, which can overlap. GPU timer data unavailable. Raw draw intervals are not presentation FPS.

Chrome and Edge Linux headless ran the WebGL-disabled navigation suite, ten planet targets, Back, swipe and touch. Chrome sampled 40–55 and Edge 52–61 requestAnimationFrame callbacks per second. These are scheduling samples, not sustained GPU frame rates. Mobile sizes emulate phone and tablet layouts in Chromium. No physical ASUS, Android, iOS, Safari or discrete GPU validation. Actual FPS and INP remain unverified.

## Regression notes

npm ci and production build passed. The lazy engine exceeds Vite's 500 kB warning threshold, about 160 kB gzip. Root qa scripts cover inline services, imagery, deep links, form validation, intro end/skip, labels, touch, guide, logos, fallback, upgrades and context loss. Retired popup/planet-fact assertions were updated to match the existing inline design. Earlier timeout runs were repeated without the 42-second wrapper. Service image decoding was repeated against an uninterrupted build. Contact delivery is mocked. No external mail was sent.

Use measure.mjs with before/original on localhost port 5427 serving V27 and after/full/disabled/slow/ios/intro on 5428 serving V28. The ios label describes viewport only. Raw waterfalls and screenshots are in evidence. To repeat the motion suite set CHROMIUM to the chosen executable. Run node qa-gpu.mjs separately for forced software WebGL.

## Hosting

Render returned the same entry asset names as V27. WAW edge only. HTML HIT, JS Brotli MISS, video EXPIRED, WebP MISS, later EXPIRED. Observed max-age=0 and s-maxage=300. Direct requests took roughly 0.32–0.46 s to first byte through the cloud proxy. See render.txt. Hashed Vite files receive immutable caching in the proposed configuration. Replace versioned filenames when artwork changes. No other region, live cache changes, load test or capacity guarantee. No evidence isolating Render as the cause.
