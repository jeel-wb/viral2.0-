import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("evidence", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const base = process.env.URL || "http://localhost:5428/";
const errors = [];
for (const low of [true, false]) {
  const p = await browser.newPage({
    hasTouch: true,
    deviceScaleFactor: 2,
    viewport: { width: 390, height: 844 },
  });
  p.setDefaultTimeout(20000);
  const urls = [];
  p.on("request", (r) => urls.push(r.url().split("/").pop()));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript((low) => {
    Object.defineProperty(navigator, "deviceMemory", { value: low ? 2 : 6 });
    Object.defineProperty(navigator, "hardwareConcurrency", {
      value: low ? 4 : 8,
    });
  }, low);
  await p.addInitScript(()=>localStorage.setItem("tvt-guide","seen"));await p.goto(base+(low?"?quality=lite":"?quality=3d"));
  if (low) {
    await p.waitForSelector("body.lite.single");
    await p.click("#cinema button");assert(!urls.some(s=>/milky8|scene-/.test(s)));
    console.log("Lite network", urls);
  } else {
    await p.waitForSelector("#cinema.playing");
    assert.match(
      await p.locator("video").getAttribute("src"),
      /light\/intro-tall/,
    );
    await p.click("#cinema button");
    await p.waitForFunction(
      () => document.querySelector("canvas").width >= 390,
    );
    assert(urls.some(s=>s.includes("earth_daymap.webp")));
  }
  async function shot(id) {
    await p.waitForTimeout(360);
    await p.screenshot({ path: "evidence/" + id + ".jpg", quality: 80 });
  }
  await shot(low ? "lite" : "balanced");
  await p.tap("#next");await p.tap("#next");
  await p.tap("#featured");
  await p.waitForSelector("#why:visible");
  await p.tap('#why a[href="#digital"]');
  await p.waitForSelector("#digital:visible");
  await p.keyboard.press("Escape");
  await p.tap("#explore");
  await p.waitForSelector("body.grid");
  await shot(low ? "map" : "map3d");
  await p.tap("#explore");
  await p.tap("#menu");
  await p.waitForSelector("#quality");
  if (low) {
    await p.selectOption("#quality", "3d");
    await p.waitForURL("**/?quality=3d");
    assert.match(p.url(), /quality=3d/);
  }
  console.log(low ? "Lite" : "Balanced", errors);
  await p.close();
}
await browser.close();
assert.deepEqual(errors, []);
