import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const origin = process.env.TEST_URL || "http://127.0.0.1:3200";
const out = process.env.SCREENSHOTS;
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  const page = await b.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  const routes = [
    "/",
    "/research",
    "/engineering",
    "/research/orbit",
    "/research/collision-prediction",
    "/research/embodied-ai",
    "/engineering/monte-carlo-localization",
    "/engineering/odometry-wheel",
    "/engineering/pneumatic-claw",
    "/engineering/vex-robot",
    "/about",
    "/experience",
    "/contact",
  ];
  const titles = new Set();
  if (out) fs.mkdirSync(out, { recursive: true });
  for (const route of routes) {
    await page.setViewportSize({ width: 1440, height: 960 });
    assert.equal((await page.goto(origin + route)).status(), 200);
    assert.equal(await page.locator('a[href*="/writing"]').count(), 0);
    titles.add(await page.title());
    assert.equal(await page.locator("main h1").count(), 1);
    assert.ok(await page.locator("meta[name=description]").count());
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1440, 1280, 1024, 768, 390, 375]) {
      await page.setViewportSize({ width, height: width < 500 ? 840 : 960 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow) errors.push([route, width, overflow]);
      if (out && [1440, 375].includes(width))
        await page.screenshot({
          path: out + "/" + (route.split("/").pop() || "home") + width + ".png",
        });
    }
    console.log(route, errors.length);
  }
  assert.equal(titles.size, routes.length);
  const button = (name) => page.getByRole("button", { name, exact: true });
  await button("Menu").click();
  await page.keyboard.press("Escape");
  assert.equal(await button("Menu").getAttribute("aria-expanded"), "false");
  await button("Toggle dark mode").click();
  await page.reload();
  assert(await page.locator("html.dark").count());
  await page.goto(origin + "/engineering");
  await button("Algorithms").click();
  assert.equal(await page.locator(".feed a").count(), 1);
  await button("All").click();
  assert.equal(await page.locator(".feed a").count(), 4);
  await page.setViewportSize({ width: 1280, height: 900 });

  await page.goto(origin);
  assert.equal(
    await page.locator("main button,main input,main [tabindex]").count(),
    0,
  );
  assert.equal(
    await page
      .locator(".wheel canvas")
      .evaluate((c) => getComputedStyle(c).opacity),
    "0",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const r of [routes[3], routes[4], routes[6]]) {
    await page.goto(origin + r);
    assert.equal(await page.locator("main button,main input").count(), 0);
    const svg = page.locator(".lab svg");
    const initial = await svg.innerHTML();
    await page.waitForTimeout(1200);
    assert.notEqual(initial, await svg.innerHTML());
    if (out)
      await page.screenshot({
        path: out + "/" + r.split("/").pop() + "dark.png",
      });
  }
  await page.goto(origin);
  await page.waitForFunction(
    () => document.querySelector(".wheel canvas").style.opacity === "1",
    null,
    { timeout: 60000 },
  );
  const capture = () => page.locator("canvas").evaluate((c) => c.toDataURL());
  const first = await capture();
  await page.waitForTimeout(1500);
  assert.notEqual(first, await capture());
  if (out) await page.screenshot({ path: out + "/live.png" });
  console.log(errors);
  assert.equal(errors.length, 0);
  assert.equal((await page.goto(origin + "/missing-page")).status(), 404);
  console.log("78 layouts and interaction checks passed");
} finally {
  await b.close();
}
