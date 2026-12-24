import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--no-sandbox", "--disable-webgl"],
});
try {
  const page = await b.newPage();
  const url = process.env.TEST_URL || "http://127.0.0.1:3200/";
  for (const w of [1440, 768, 375]) {
    await page.setViewportSize({ width: w, height: w > 768 ? 900 : 812 });
    await page.goto(url);
    await page.locator(".sprout").waitFor({ state: "visible" });
    await page.waitForTimeout(500);
    const read = () =>
      page.locator(".sprout").evaluate((e) => e.style.transform);
    const start = await read();
    assert.ok(start);
    await page.evaluate(() =>
      window.scrollTo({ top: innerHeight * 0.55, behavior: "instant" }),
    );
    await page.waitForTimeout(140);
    const airborne = await page
      .locator(".sprout")
      .evaluate((e) => e.getAnimations().length);
    await page.waitForTimeout(610);
    const mid = await read();
    assert.notEqual(start, mid);
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
    );
    await page.waitForTimeout(720);
    console.log(w, start, mid, await read(), airborne);
    assert.notEqual(start, await read());
  }
} finally {
  await b.close();
}
