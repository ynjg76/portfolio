import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--no-sandbox", "--disable-webgl"],
});
try {
  await Promise.all(
    [1440, 768, 375].map(async (width) => {
      const page = await browser.newPage({ viewport: { width, height: 760 } });
      await page.goto(process.env.TEST_URL || "http://127.0.0.1:3100/");
      const buddy = page.locator(".sprout");
      await page
        .locator(".workHeading")
        .evaluate((el) =>
          window.scrollBy({
            top: el.getBoundingClientRect().bottom - 200,
            behavior: "instant",
          }),
        );
      await buddy.waitFor({ timeout: 5000 });
      const levels = await page
        .locator(".workHeading,.showcase .entry")
        .evaluateAll((els) =>
          els
            .map((el) => el.getBoundingClientRect().bottom)
            .filter((y) => y <= innerHeight),
        );
      assert.equal(levels.length, 2);
      for (const y of [levels[0], levels[1], levels[0]]) {
        await page.waitForFunction(
          (y) => {
            const el = document.querySelector('.sprout[data-phase="land"]');
            return el && Math.abs(el.getBoundingClientRect().bottom - y) < 2;
          },
          y,
          { timeout: 6500 },
        );
        if (y === levels[1] && process.env.SCREENSHOTS)
          await page.screenshot({
            path: process.env.SCREENSHOTS + "/hop" + width + ".png",
          });
        await page
          .locator('.sprout[data-phase="jump"]')
          .waitFor({ timeout: 3500 });
        await page.waitForTimeout(310);
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
        assert.equal(
          await buddy.evaluate((el) => getComputedStyle(el).pointerEvents),
          "none",
        );
      }
      await page.emulateMedia({ reducedMotion: "reduce" });
      await buddy.waitFor({ state: "hidden" });
      console.log(width, "down, up, viewport bounds and reduced motion passed");
    }),
  );
} finally {
  await browser.close();
}
