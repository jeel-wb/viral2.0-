import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("evidence", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const context = await browser.newContext({
  reducedMotion: "reduce",
  hasTouch: true,
  viewport: { width: 1440, height: 900 },
});
const url = process.env.URL || "http://localhost:5428";
const errors = [];
context.on("page", (p) => {
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
});
const p = await context.newPage();
async function shot(page, id) {
  await page.waitForSelector("main.ready article:visible");
  await page.waitForTimeout(550);
  await page.screenshot({ path: "evidence/" + id + ".jpg", quality: 88 });
  assert(
    await page.evaluate(
      () =>
        document.querySelector("main").scrollWidth <=
        document.querySelector("main").clientWidth + 1,
    ),
  );
  console.log(id);
}
async function inline(id,count) {
  assert.equal(await p.locator(".expand").count(),0);
  assert.equal(await p.locator("article:visible .offer").count(),count);
  await p.locator('footer').scrollIntoViewIfNeeded();
  await shot(p,id);
}
await p.goto(url + "/#sun");
await p.waitForSelector("body:not(.warming)");
await shot(p, "about");
await inline("story",0);
for (const [width, height] of [
  [390, 844],
  [768, 1024],
  [360, 800],
]) {
  await p.setViewportSize({ width, height });
  await shot(p, "about" + width);
}
await p.locator("#about .cta").tap();
await p.waitForSelector("#why:visible");
await shot(p, "why");
await p.tap('#why [href="#digital"]');
await p.waitForSelector("#digital:visible");
await p.locator("#digital .serviceTitle").first().tap();
await shot(p, "digital");
await inline("social",5);
await p.setViewportSize({ width: 1024, height: 768 });
await p.goto(url + "/#offline");
await shot(p, "offline");
await p.locator("#offline .offer .serviceTitle").last().click();
console.log(errors);
await browser.close();
assert.deepEqual(errors, []);
