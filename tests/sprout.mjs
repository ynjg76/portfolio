import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--no-sandbox", "--disable-webgl"],
});
try {
  const page = await browser.newPage();
  const url = process.env.TEST_URL || "http://127.0.0.1:3100/";
  const buddy = page.locator(".sprout");
  const phase = () => buddy.getAttribute("data-phase");
  const scroll = async (y) => {
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      y,
    );
    await page.waitForTimeout(60);
  };
  for (const width of [1440, 768, 375]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 812 });
    await page.goto(url);
    await scroll(0);
    await buddy.waitFor({ state: "visible" });
    await page.waitForTimeout(430);
    if (process.env.SCREENSHOTS)
      await page.screenshot({
        path: process.env.SCREENSHOTS + "/top" + width + ".png",
      });
    const start = await buddy.boundingBox();
    await scroll(95);
    assert.equal(await phase(), "rest");
    assert.ok(Math.abs((await buddy.boundingBox()).y + 95 - start.y) < 3);
    await scroll(start.y - 65);
    // Read the position in the same frame as the slide phase.
    const first = await page.waitForFunction(() => {
      const el = document.querySelector('.sprout[data-phase="slide"]');
      return el?.getBoundingClientRect().toJSON();
    }, null, { timeout: 3000 }).then((handle) => handle.jsonValue());
    assert.ok(Math.abs(first.x + first.width - width) < 2);
    for (let i = 1; i <= 6; i++) await scroll(start.y - 65 + i * 32);
    const last = await buddy.boundingBox();
    assert.equal(await phase(), "slide");
    assert.ok(last.y > first.y + 35);
    if (process.env.SCREENSHOTS)
      await page.screenshot({
        path: process.env.SCREENSHOTS + "/slide" + width + ".png",
      });
    await page.waitForSelector('.sprout[data-phase="rest"]', { timeout: 3000 });
    const landed = await buddy.boundingBox();
    assert.ok(landed.x < first.x - 20 && landed.y > 0 && landed.y < 812);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await scroll(0);
    await page.waitForTimeout(550);
    assert.ok(Math.abs((await buddy.boundingBox()).y - start.y) < 3);
    console.log(width, "edge slide and return passed");
  }
} finally {
  await browser.close();
}
