import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-webgl"],
});
const c = await b.newContext({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
  hasTouch: true,
});
const p = await c.newPage();
const base = process.env.URL || "http://localhost:5428/";
const bad = [];
c.on("page", (page) => {
  page.on("pageerror", (e) => bad.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) bad.push(r.url());
  });
});
for (const [category, n] of [
  ["offline", 9],
  ["digital", 5],
]) {
  await p.goto(base + "#" + category);
  let rows = p.locator("#" + category + " .offer");
  await rows.first().waitFor();
  assert.equal(await rows.count(), n);
  for (let i = 0; i < n; i++) {
    let d = rows.nth(i);
    const part=await d.getAttribute("data-part");
    await p.goto(base+"#"+category+"/"+part);
    await p.waitForSelector('section[data-part="'+part+'"]:focus');
    await d.locator('img').evaluate(el=>el.decode());
    assert(await d.locator('.serviceTitle').isVisible());
    console.log(part);
  }
}
await p.goto(base + "#contact");
await p.locator("#contact form button").click();
assert.equal(
  await p.locator("input[name=name]").evaluate((e) => e.validity.valueMissing),
  true,
);
await b.close();
assert.deepEqual(bad, []);
console.log("14 inline sections, assets, contact validation passed");
