import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("evidence", { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  reducedMotion: "reduce",
});
p.setDefaultTimeout(50000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await p.addInitScript(()=>localStorage.setItem("tvt-guide","seen"));
await p.goto(process.env.URL || "http://localhost:5428");
await p.waitForSelector("#targets a:visible");
const shot = async (name) => {
  await p.waitForTimeout(600);
  await p.screenshot({ path: "evidence/" + name + ".png" });
};
for (const [width, height] of [
  [390, 844],
  [360, 800],
  [768, 1024],
  [1440, 900],
]) {
  await p.setViewportSize({ width, height });
  await shot(width);
  assert.equal(await p.locator("#dock .categories a:visible").count(), 0);
  console.log(width);
  if (width === 390 || width === 1440) {
    for (const [category, count] of [
      ["offline", 9],
      ["digital", 5],
    ]) {
      await p.locator("#menu").click();
      const btn = p.locator('#directory a[href="#' + category + '"]');
      if (width === 390) await btn.tap();
      else await btn.click();
      await p.waitForSelector("#" + category + ":visible");
      const details = p.locator("#" + category + " .offer");
      assert.equal(await details.count(), count);
      await shot(category + width);
      for (const detail of await details.all()) {
        await detail.scrollIntoViewIfNeeded();
        assert(await detail.locator(".serviceTitle").isVisible());
        await detail.locator("img").evaluate(el=>el.decode());
      }
      await p.locator("#" + category + " .cta").click();
      await p.waitForSelector("form:visible");
      await p.keyboard.press("Escape");
      await p.waitForSelector("#dock");
      console.log(category, "details + contact passed");
    }
  }
}
assert.equal(await p.locator(".offer").count(), 14);
for (const id of ["earth", "venus", "pluto"]) {
  await p.locator('#targets [href="#' + id + '"]').click();
  await p.waitForSelector("main.ready article:visible");
  assert.equal(await p.locator(".facts").count(),0);
  await p.keyboard.press("Escape");
  await p.waitForSelector("#dock");
  console.log(id, "inline passed");
}
await p.locator("#menu").click();
await p.locator('#directory [href="#why"]').click();
await p.waitForSelector("#why:visible");
await b.close();
assert.deepEqual(errors, []);
console.log("OK");
